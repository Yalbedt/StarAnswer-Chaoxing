using System;
using System.Security.Cryptography;
using System.Text;

internal static class ProtectHelper
{
    private static int Main(string[] args)
    {
        try
        {
            if (args.Length != 1 || (args[0] != "Protect" && args[0] != "Unprotect")) return 2;
            byte[] input = Convert.FromBase64String(Console.In.ReadToEnd().Trim());
            byte[] entropy = Encoding.UTF8.GetBytes("ChaoxingQA.ChatGPT.Local.v1");
            byte[] result = args[0] == "Protect"
                ? ProtectedData.Protect(input, entropy, DataProtectionScope.CurrentUser)
                : ProtectedData.Unprotect(input, entropy, DataProtectionScope.CurrentUser);
            Console.Out.Write(Convert.ToBase64String(result));
            return 0;
        }
        catch
        {
            Console.Error.Write("Credential protection failed.");
            return 1;
        }
    }
}
