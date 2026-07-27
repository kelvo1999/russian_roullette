import random
import time

print("=" * 40)
print("      PYTHON RUSSIAN ROULETTE")
print("=" * 40)

input("Press Enter to spin the cylinder...")

bullet = random.randint(1, 6)
chamber = 1

while True:
    input(f"\nRound {chamber} - Press Enter to pull the trigger...")

    print("Click..." if chamber != bullet else "💥 BANG!")

    time.sleep(1)

    if chamber == bullet:
        print("\nGame Over!")
        break
    else:
        print("😅 You survived this round.")
        chamber += 1

        if chamber > 6:
            print("\n🎉 You survived all six chambers!")
            break