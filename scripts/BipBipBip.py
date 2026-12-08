"""Task-done chime: three rising beeps so the user knows to come back and check.

Run after finishing any task:  python BipBipBip.py
"""
import sys
import time


def main() -> None:
    try:
        import winsound

        for freq in (880, 1100, 1320):
            winsound.Beep(freq, 140)
            time.sleep(0.08)
    except Exception:
        # Non-Windows or no sound device: fall back to the terminal bell.
        for _ in range(3):
            sys.stdout.write("\a")
            sys.stdout.flush()
            time.sleep(0.15)


if __name__ == "__main__":
    main()
