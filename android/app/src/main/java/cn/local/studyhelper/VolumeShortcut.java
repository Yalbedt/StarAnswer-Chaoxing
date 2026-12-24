package cn.local.studyhelper;

/** Pairs physical presses with releases. No key codes or events are persisted. */
final class VolumeShortcut {
    enum Action { PASS, CONSUME, START, STOP, VOLUME_UP, VOLUME_DOWN }
    private int held;
    private long since;
    private boolean repeated, blocked;

    void reset() { held = 0; repeated = blocked = false; }

    Action down(int direction, long downTime, boolean repeat, boolean eligible) {
        if (held != 0 && held != direction) {
            blocked = true; // Never run a shortcut for a two-key chord.
            return Action.PASS;
        }
        if (repeat) {
            if (held == 0 || since != downTime) return Action.PASS;
            repeated = true;
            return eligible && !blocked ? volume(direction) : Action.CONSUME;
        }
        reset();
        if (!eligible) return Action.PASS;
        held = direction;
        since = downTime;
        return Action.CONSUME;
    }

    Action up(int direction, long downTime, long eventTime, int longPressMs,
              boolean eligible, boolean cancelled) {
        if (held != direction) return Action.PASS;
        boolean valid = since == downTime && eventTime >= since && eligible && !blocked && !cancelled;
        boolean wasRepeat = repeated;
        reset();
        if (!valid || wasRepeat) return Action.CONSUME;
        if (eventTime - downTime >= longPressMs) return volume(direction);
        return direction > 0 ? Action.START : Action.STOP;
    }

    private static Action volume(int direction) {
        return direction > 0 ? Action.VOLUME_UP : Action.VOLUME_DOWN;
    }
}
