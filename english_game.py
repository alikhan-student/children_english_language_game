"""
SunnyWords - A Simple Children-Friendly English Learning Game
Uses ONLY the Python standard library (random, json, sys).

Run interactively in any terminal:
    python3 english_game.py
"""

import json
import random
import sys

# Kid-friendly English vocabulary grouped by simple everyday topics.
WORDS = [
    # Animals
    {
        "word": "CAT",
        "topic": "animals",
        "emoji": "🐱",
        "clue": "A small furry pet that says meow.",
        "example": "The happy cat naps on a warm rug.",
        "tip": "Rhymes with hat and mat.",
    },
    {
        "word": "DOG",
        "topic": "animals",
        "emoji": "🐶",
        "clue": "A friendly pet that wags its tail and barks.",
        "example": "My dog likes to fetch the red ball.",
        "tip": "Starts with the D sound like duck.",
    },
    {
        "word": "DUCK",
        "topic": "animals",
        "emoji": "🦆",
        "clue": "A bird that swims on a pond and says quack.",
        "example": "The yellow duck splashes in the water.",
        "tip": "Ends with the ck sound.",
    },
    {
        "word": "FROG",
        "topic": "animals",
        "emoji": "🐸",
        "clue": "A little green jumper that lives near water.",
        "example": "A green frog hops onto a lily pad.",
        "tip": "Starts with fr like friend.",
    },
    {
        "word": "BEAR",
        "topic": "animals",
        "emoji": "🐻",
        "clue": "A big furry forest animal that loves honey.",
        "example": "The brown bear walks through the woods.",
        "tip": "Rhymes with pear.",
    },
    {
        "word": "BIRD",
        "topic": "animals",
        "emoji": "🐦",
        "clue": "An animal with feathers and wings that can fly.",
        "example": "A blue bird sings in the tall tree.",
        "tip": "Starts with B and has ir in the middle.",
    },
    {
        "word": "FISH",
        "topic": "animals",
        "emoji": "🐟",
        "clue": "An animal with fins that swims underwater.",
        "example": "Three silver fish swim in the clear stream.",
        "tip": "Ends with the sh sound.",
    },
    {
        "word": "LION",
        "topic": "animals",
        "emoji": "🦁",
        "clue": "A big wild cat with a golden mane that roars.",
        "example": "The lion rests under the shady tree.",
        "tip": "Has four letters: L - I - O - N.",
    },
    # Fruits & Food
    {
        "word": "APPLE",
        "topic": "fruits",
        "emoji": "🍎",
        "clue": "A sweet crunchy fruit that is often red or green.",
        "example": "I pack a crisp red apple for lunch.",
        "tip": "Starts with A and has two p letters.",
    },
    {
        "word": "BANANA",
        "topic": "fruits",
        "emoji": "🍌",
        "clue": "A long yellow fruit that you peel before eating.",
        "example": "Monkeys love to eat a ripe yellow banana.",
        "tip": "Has three a letters: b-a-n-a-n-a.",
    },
    {
        "word": "GRAPE",
        "topic": "fruits",
        "emoji": "🍇",
        "clue": "A tiny round purple or green fruit that grows in bunches.",
        "example": "Each sweet grape pops in your mouth.",
        "tip": "Starts with gr like green.",
    },
    {
        "word": "ORANGE",
        "topic": "fruits",
        "emoji": "🍊",
        "clue": "A juicy round citrus fruit named after its bright color.",
        "example": "We squeeze fresh orange juice for breakfast.",
        "tip": "Starts with O and ends with nge.",
    },
    {
        "word": "PEAR",
        "topic": "fruits",
        "emoji": "🍐",
        "clue": "A sweet green fruit shaped like a little bell.",
        "example": "She takes a bite of a soft green pear.",
        "tip": "Rhymes with bear.",
    },
    {
        "word": "MELON",
        "topic": "fruits",
        "emoji": "🍈",
        "clue": "A large sweet fruit with lots of juice inside.",
        "example": "Cold melon slices taste great in summer.",
        "tip": "Two syllables: mel-on.",
    },
    {
        "word": "BREAD",
        "topic": "fruits",
        "emoji": "🍞",
        "clue": "A warm baked food used to make sandwiches and toast.",
        "example": "Dad slices fresh bread for morning toast.",
        "tip": "Starts with br like brown.",
    },
    {
        "word": "MILK",
        "topic": "fruits",
        "emoji": "🥛",
        "clue": "A creamy white drink that keeps your bones strong.",
        "example": "I pour a cold glass of milk with cookies.",
        "tip": "Starts with M and ends with lk.",
    },
    # Colors & Shapes
    {
        "word": "RED",
        "topic": "colors",
        "emoji": "🟥",
        "clue": "The bright color of strawberries and fire trucks.",
        "example": "She painted a big red heart on paper.",
        "tip": "Three short letters: R - E - D.",
    },
    {
        "word": "BLUE",
        "topic": "colors",
        "emoji": "🟦",
        "clue": "The calm color of a clear daytime sky and the ocean.",
        "example": "Look up at the bright blue sky!",
        "tip": "Rhymes with true and glue.",
    },
    {
        "word": "GREEN",
        "topic": "colors",
        "emoji": "🟩",
        "clue": "The fresh color of spring grass and tree leaves.",
        "example": "The park is full of green trees.",
        "tip": "Has two e letters in the middle.",
    },
    {
        "word": "YELLOW",
        "topic": "colors",
        "emoji": "🟨",
        "clue": "The cheerful color of lemons and the bright sun.",
        "example": "I drew a yellow sunflower in art class.",
        "tip": "Starts with Y and has two l letters.",
    },
    {
        "word": "CIRCLE",
        "topic": "colors",
        "emoji": "⭕",
        "clue": "A round shape like a wheel or a cookie with no corners.",
        "example": "Trace a big circle around the plate.",
        "tip": "Starts with C that sounds like S.",
    },
    {
        "word": "SQUARE",
        "topic": "colors",
        "emoji": "🟧",
        "clue": "A shape with four equal straight sides and four corners.",
        "example": "A window pane is shaped like a square.",
        "tip": "Starts with sq.",
    },
    {
        "word": "STAR",
        "topic": "colors",
        "emoji": "⭐",
        "clue": "A bright twinkling shape in the night sky.",
        "example": "You earned a shiny gold star today!",
        "tip": "Rhymes with car and jar.",
    },
    {
        "word": "HEART",
        "topic": "colors",
        "emoji": "❤️",
        "clue": "A loving shape you draw on friendly cards.",
        "example": "He cut out a paper heart for Mom.",
        "tip": "Contains the little word ear inside it.",
    },
    # Nature & Sky
    {
        "word": "SUN",
        "topic": "nature",
        "emoji": "☀️",
        "clue": "The bright warm star that lights up our daytime.",
        "example": "The golden sun shines above the hills.",
        "tip": "Rhymes with fun and run.",
    },
    {
        "word": "MOON",
        "topic": "nature",
        "emoji": "🌙",
        "clue": "The glowing white circle or crescent seen at night.",
        "example": "The silver moon glows softly in the dark.",
        "tip": "Has two o letters in the middle.",
    },
    {
        "word": "TREE",
        "topic": "nature",
        "emoji": "🌳",
        "clue": "A tall plant with a wooden trunk, branches, and leaves.",
        "example": "Squirrels climb up the old oak tree.",
        "tip": "Ends with two e letters.",
    },
    {
        "word": "CLOUD",
        "topic": "nature",
        "emoji": "☁️",
        "clue": "A fluffy white shape floating high in the sky.",
        "example": "That cloud looks just like a fluffy sheep.",
        "tip": "Starts with cl and has ou in the middle.",
    },
    {
        "word": "RAIN",
        "topic": "nature",
        "emoji": "🌧️",
        "clue": "Gentle drops of water falling down from the sky.",
        "example": "Flowers drink up the cool spring rain.",
        "tip": "Rhymes with train.",
    },
    {
        "word": "FLOWER",
        "topic": "nature",
        "emoji": "🌸",
        "clue": "A colorful blooming plant that smells sweet.",
        "example": "A busy bee landed on the pink flower.",
        "tip": "Starts with fl and ends with er.",
    },
    {
        "word": "RIVER",
        "topic": "nature",
        "emoji": "🏞️",
        "clue": "A long flowing stream of fresh water moving to the sea.",
        "example": "Small boats float down the calm river.",
        "tip": "Two syllables: riv-er.",
    },
    {
        "word": "RAINBOW",
        "topic": "nature",
        "emoji": "🌈",
        "clue": "A colorful arc in the sky after sun meets rain.",
        "example": "We spotted a bright rainbow after the storm.",
        "tip": "Made of two small words: rain + bow.",
    },
]

TOPICS = {
    "animals": "Animals",
    "fruits": "Fruits & Food",
    "colors": "Colors & Shapes",
    "nature": "Nature & Sky",
}


def get_words(topic="all"):
    """Return all words or words filtered by topic."""
    if topic == "all" or topic not in TOPICS:
        return list(WORDS)
    return [item for item in WORDS if item["topic"] == topic]


def make_match_question(item, pool):
    """Create a 4-choice Word Match question."""
    other_words = [w["word"] for w in pool if w["word"] != item["word"]]
    if len(other_words) < 3:
        other_words = [w["word"] for w in WORDS if w["word"] != item["word"]]
    distractors = random.sample(other_words, 3)
    choices = distractors + [item["word"]]
    random.shuffle(choices)
    return {
        "mode": "match",
        "word": item["word"],
        "topic": item["topic"],
        "emoji": item["emoji"],
        "clue": item["clue"],
        "example": item["example"],
        "tip": item["tip"],
        "choices": choices,
    }


def make_missing_letter_question(item):
    """Create a Missing Letter puzzle by hiding one letter."""
    word = item["word"]
    # Pick a letter inside the word (prefer middle letters for clarity)
    if len(word) > 2:
        hidden_index = random.randint(1, len(word) - 2)
    else:
        hidden_index = 0
    missing_letter = word[hidden_index]
    masked = [ch if idx != hidden_index else "_" for idx, ch in enumerate(word)]

    alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    wrong_letters = [ch for ch in alphabet if ch != missing_letter]
    choices = random.sample(wrong_letters, 3) + [missing_letter]
    random.shuffle(choices)

    return {
        "mode": "missing",
        "word": word,
        "topic": item["topic"],
        "emoji": item["emoji"],
        "clue": item["clue"],
        "example": item["example"],
        "tip": item["tip"],
        "masked_letters": masked,
        "hidden_index": hidden_index,
        "missing_letter": missing_letter,
        "choices": choices,
    }


def make_scramble_question(item):
    """Create a Word Scramble puzzle with shuffled letter tiles."""
    word = item["word"]
    letters = list(word)
    shuffled = list(letters)
    # Shuffle until the order differs from the original word
    for _ in range(10):
        random.shuffle(shuffled)
        if shuffled != letters:
            break
    if shuffled == letters and len(shuffled) >= 2:
        shuffled[0], shuffled[-1] = shuffled[-1], shuffled[0]

    return {
        "mode": "scramble",
        "word": word,
        "topic": item["topic"],
        "emoji": item["emoji"],
        "clue": item["clue"],
        "example": item["example"],
        "tip": item["tip"],
        "scrambled_letters": shuffled,
    }


def build_round(topic="all", mode="match", count=6):
    """Build a friendly round of questions using simple Python lists."""
    pool = get_words(topic)
    selected = random.sample(pool, min(count, len(pool)))
    questions = []
    for idx, item in enumerate(selected):
        active_mode = mode
        if mode == "mix":
            active_mode = ["match", "missing", "scramble"][idx % 3]
        if active_mode == "missing":
            questions.append(make_missing_letter_question(item))
        elif active_mode == "scramble":
            questions.append(make_scramble_question(item))
        else:
            questions.append(make_match_question(item, pool))
    return questions


def check_answer(mode, word, guess, hidden_index=None):
    """Check a child's answer and return encouraging feedback."""
    clean_word = str(word).strip().upper()
    clean_guess = str(guess).strip().upper()

    if mode == "missing" and hidden_index is not None:
        expected = clean_word[int(hidden_index)]
        is_correct = clean_guess == expected
    else:
        is_correct = clean_guess == clean_word

    item = next((w for w in WORDS if w["word"] == clean_word), None)
    example = item["example"] if item else ""

    if is_correct:
        praises = [
            f"Awesome job! {clean_word} is right!",
            f"Hooray! You got {clean_word}!",
            f"Super star! {clean_word} is correct!",
            f"Way to go! You spelled {clean_word}!",
        ]
        return {
            "correct": True,
            "message": random.choice(praises),
            "word": clean_word,
            "example": example,
        }

    return {
        "correct": False,
        "message": "Almost! Listen to the clue or peek at the hint and try again.",
        "word": clean_word,
        "example": example,
    }


def play_terminal_game():
    """Run the friendly interactive English learning game in the terminal."""
    print("\n" + "=" * 48)
    print("  SUNNYWORDS - Learn English with Python!")
    print("=" * 48)
    print("Pick a topic:")
    print("  1. Animals")
    print("  2. Fruits & Food")
    print("  3. Colors & Shapes")
    print("  4. Nature & Sky")
    print("  5. All Topics")

    topic_map = {
        "1": "animals",
        "2": "fruits",
        "3": "colors",
        "4": "nature",
        "5": "all",
    }
    topic_choice = input("\nEnter 1-5 (default 5): ").strip()
    topic = topic_map.get(topic_choice, "all")

    print("\nPick a game mode:")
    print("  1. Word Match (pick the matching word)")
    print("  2. Missing Letter (find the missing letter)")
    print("  3. Word Scramble (unscramble the letters)")
    mode_map = {"1": "match", "2": "missing", "3": "scramble"}
    mode_choice = input("\nEnter 1-3 (default 1): ").strip()
    mode = mode_map.get(mode_choice, "match")

    questions = build_round(topic=topic, mode=mode, count=5)
    stars = 0

    print(f"\nGreat! Let's play {len(questions)} fun questions.\n")

    for index, q in enumerate(questions, start=1):
        print(f"--- Question {index} of {len(questions)} ---")
        print(f"{q['emoji']}  Clue: {q['clue']}")

        if q["mode"] == "match":
            for i, option in enumerate(q["choices"], start=1):
                print(f"   {i}. {option}")
            reply = input("Type the word or number (or 'hint'): ").strip()
            if reply.lower() == "hint":
                print(f"   Hint: {q['tip']}")
                reply = input("Now type your answer: ").strip()
            if reply.isdigit() and 1 <= int(reply) <= len(q["choices"]):
                guess = q["choices"][int(reply) - 1]
            else:
                guess = reply
            result = check_answer("match", q["word"], guess)

        elif q["mode"] == "missing":
            print("   Word: " + " ".join(q["masked_letters"]))
            print("   Choices: " + ", ".join(q["choices"]))
            reply = input("Type the missing letter (or 'hint'): ").strip()
            if reply.lower() == "hint":
                print(f"   Hint: {q['tip']}")
                reply = input("Missing letter: ").strip()
            result = check_answer("missing", q["word"], reply, q["hidden_index"])

        else:
            print("   Scrambled letters: " + " ".join(q["scrambled_letters"]))
            reply = input("Unscramble the word (or 'hint'): ").strip()
            if reply.lower() == "hint":
                print(f"   Hint: Starts with '{q['word'][0]}'. {q['tip']}")
                reply = input("Your word: ").strip()
            result = check_answer("scramble", q["word"], reply)

        if result["correct"]:
            stars += 1
            print(f"   ★ {result['message']}")
        else:
            print(f"   Oops! The word was {q['word']}.")
        print(f"   Example: {q['example']}\n")

    print("=" * 48)
    print(f"  All done! You earned {stars} out of {len(questions)} stars!")
    print("=" * 48 + "\n")


def main():
    args = sys.argv[1:]
    if not args:
        play_terminal_game()
        return

    if "--words" in args:
        topic = "all"
        if "--topic" in args:
            idx = args.index("--topic")
            if idx + 1 < len(args):
                topic = args[idx + 1]
        print(json.dumps({"words": get_words(topic), "topics": TOPICS}))
        return

    if "--round" in args:
        topic = "all"
        mode = "match"
        count = 6
        if "--topic" in args:
            idx = args.index("--topic")
            if idx + 1 < len(args):
                topic = args[idx + 1]
        if "--mode" in args:
            idx = args.index("--mode")
            if idx + 1 < len(args):
                mode = args[idx + 1]
        if "--count" in args:
            idx = args.index("--count")
            if idx + 1 < len(args):
                count = int(args[idx + 1])
        print(json.dumps({"questions": build_round(topic=topic, mode=mode, count=count)}))
        return

    if "--check" in args:
        payload = json.loads(sys.stdin.read() or "{}")
        result = check_answer(
            payload.get("mode", "match"),
            payload.get("word", ""),
            payload.get("guess", ""),
            payload.get("hidden_index"),
        )
        print(json.dumps(result))
        return


if __name__ == "__main__":
    main()
