using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Text;
using System.Web.Script.Serialization;

// A deliberately narrow native messaging host. It can only run the existing
// local launcher with --no-open. It never reads the login vault or forwards data.
internal static class NativeBridgeLauncher
{
    private static readonly JavaScriptSerializer Json = new JavaScriptSerializer();

    private static byte[] ReadExactly(Stream input, int count)
    {
        byte[] buffer = new byte[count];
        int read = 0;
        while (read < count)
        {
            int size = input.Read(buffer, read, count - read);
            if (size == 0) throw new InvalidDataException();
            read += size;
        }
        return buffer;
    }

    private static void Reply(bool ok)
    {
        byte[] body = Encoding.UTF8.GetBytes(ok ? "{\"ok\":true}" : "{\"ok\":false}");
        byte[] length = BitConverter.GetBytes(body.Length);
        if (!BitConverter.IsLittleEndian) Array.Reverse(length);
        using (Stream output = Console.OpenStandardOutput())
        {
            output.Write(length, 0, length.Length);
            output.Write(body, 0, body.Length);
            output.Flush();
        }
    }

    private static bool Allowed(string directory, string origin)
    {
        var manifest = Json.Deserialize<Dictionary<string, object>>(File.ReadAllText(
            Path.Combine(directory, "cn.chaoxing_qa.bridge_launcher.json"), Encoding.UTF8));
        object origins;
        if (!manifest.TryGetValue("allowed_origins", out origins)) return false;
        var list = origins as System.Collections.IEnumerable;
        if (list == null) return false;
        foreach (object item in list) if (String.Equals(item as string, origin, StringComparison.Ordinal)) return true;
        return false;
    }

    private static int Main(string[] args)
    {
        try
        {
            string directory = AppDomain.CurrentDomain.BaseDirectory;
            if (args.Length < 1 || !Allowed(directory, args[0])) throw new InvalidDataException();
            using (Stream input = Console.OpenStandardInput())
            {
                byte[] header = ReadExactly(input, 4);
                if (!BitConverter.IsLittleEndian) Array.Reverse(header);
                uint size = BitConverter.ToUInt32(header, 0);
                if (size == 0 || size > 4096) throw new InvalidDataException();
                string body = new UTF8Encoding(false, true).GetString(ReadExactly(input, (int)size));
                var message = Json.Deserialize<Dictionary<string, object>>(body);
                object action;
                if (message == null || message.Count != 1 || !message.TryGetValue("action", out action)
                    || !String.Equals(action as string, "ensureStarted", StringComparison.Ordinal)) throw new InvalidDataException();
            }
            string root = Path.GetFullPath(Path.Combine(directory, ".."));
            string node = Path.Combine(root, "runtime", "node.exe");
            string launcher = Path.Combine(directory, "launch.cjs");
            if (!File.Exists(node) || !File.Exists(launcher)) throw new FileNotFoundException();
            var start = new ProcessStartInfo(node, "\"" + launcher + "\" --no-open")
            {
                WorkingDirectory = root, UseShellExecute = false, CreateNoWindow = true,
                WindowStyle = ProcessWindowStyle.Hidden,
                RedirectStandardOutput = true, RedirectStandardError = true
            };
            using (Process child = Process.Start(start))
            {
                // Drain diagnostics without forwarding them into the native pipe.
                child.BeginOutputReadLine(); child.BeginErrorReadLine();
                if (!child.WaitForExit(40000)) { child.Kill(); throw new TimeoutException(); }
                if (child.ExitCode != 0) throw new InvalidOperationException();
            }
            Reply(true);
            return 0;
        }
        catch
        {
            try { Reply(false); } catch { }
            return 1;
        }
    }
}
