// Curated quiz seed data for Phase 4. All questions are original, written for
// this project — not copied from any question bank — covering standard
// campus-placement topics (quantitative aptitude, logical reasoning, DSA,
// and general CS fundamentals). `companyName` must match a name in
// companies.js so the seed script can link them; use `companyName: null`
// for a general quiz not tied to any specific company.

const QUIZZES = [
  {
    companyName: null,
    title: "General Aptitude Basics",
    description: "Warm-up quantitative aptitude and logical reasoning, useful before any company drive.",
    difficulty: "EASY",
    durationMinutes: 10,
    questions: [
      {
        prompt: "A train travels 300 km in 5 hours. What is its average speed?",
        options: ["50 km/h", "60 km/h", "65 km/h", "75 km/h"],
        correctOptionIndex: 1,
        explanation: "Speed = Distance / Time = 300 / 5 = 60 km/h.",
      },
      {
        prompt: "If the ratio of two numbers is 3:5 and their sum is 64, what is the smaller number?",
        options: ["20", "24", "28", "32"],
        correctOptionIndex: 1,
        explanation: "3 parts + 5 parts = 8 parts = 64, so 1 part = 8. Smaller number = 3 × 8 = 24.",
      },
      {
        prompt: "Find the next number in the series: 2, 6, 12, 20, 30, ?",
        options: ["36", "40", "42", "44"],
        correctOptionIndex: 2,
        explanation: "Differences are 4, 6, 8, 10, 12 — each pair of consecutive integers multiplied (1×2, 2×3, 3×4...). Next term: 6×7 = 42.",
      },
      {
        prompt: "A shopkeeper marks an item 25% above cost price and gives a 10% discount. What is his profit percentage?",
        options: ["10%", "12.5%", "15%", "20%"],
        correctOptionIndex: 1,
        explanation: "Let CP = 100. Marked price = 125. Selling price after 10% discount = 112.5. Profit = 12.5%.",
      },
      {
        prompt: "All engineers are logical. Some logical people are creative. Which conclusion is valid?",
        options: [
          "All engineers are creative",
          "Some engineers may be creative",
          "No engineers are creative",
          "All creative people are engineers",
        ],
        correctOptionIndex: 1,
        explanation: "The premises only guarantee overlap is possible, not certain or impossible — 'some engineers may be creative' is the only safe conclusion.",
      },
    ],
  },
  {
    companyName: "TCS",
    title: "TCS Ninja Aptitude Practice",
    description: "Practice quantitative and verbal-style questions similar to the TCS NQT pattern.",
    difficulty: "EASY",
    durationMinutes: 12,
    questions: [
      {
        prompt: "A can complete a task in 12 days and B in 18 days. Working together, how many days will they take?",
        options: ["6.5 days", "7.2 days", "8 days", "9 days"],
        correctOptionIndex: 1,
        explanation: "Combined rate = 1/12 + 1/18 = 5/36 per day. Time = 36/5 = 7.2 days.",
      },
      {
        prompt: "What is the compound interest on ₹10,000 at 10% per annum for 2 years?",
        options: ["₹2,000", "₹2,100", "₹2,200", "₹2,400"],
        correctOptionIndex: 1,
        explanation: "CI = 10000 × (1.1)^2 − 10000 = 12100 − 10000 = ₹2,100.",
      },
      {
        prompt: "Choose the word most nearly opposite in meaning to 'CANDID'.",
        options: ["Honest", "Secretive", "Blunt", "Frank"],
        correctOptionIndex: 1,
        explanation: "'Candid' means open and honest; 'secretive' is its opposite.",
      },
      {
        prompt: "If a code assigns A=1, B=2, ... Z=26, what does the word 'CAB' sum to?",
        options: ["6", "8", "10", "12"],
        correctOptionIndex: 0,
        explanation: "C=3, A=1, B=2. Sum = 3+1+2 = 6.",
      },
      {
        prompt: "A sum of money doubles itself in 8 years at simple interest. What is the rate of interest per annum?",
        options: ["10%", "12.5%", "15%", "20%"],
        correctOptionIndex: 1,
        explanation: "For SI to double, Rate × Time = 100 → Rate = 100/8 = 12.5%.",
      },
    ],
  },
  {
    companyName: "Amazon",
    title: "Amazon DSA Fundamentals",
    description: "Core data structures and algorithms concepts commonly probed at Amazon's technical rounds.",
    difficulty: "MEDIUM",
    durationMinutes: 15,
    questions: [
      {
        prompt: "What is the average-case time complexity of searching in a balanced binary search tree?",
        options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
        correctOptionIndex: 1,
        explanation: "A balanced BST has height O(log n), so search takes O(log n) in the average and worst case.",
      },
      {
        prompt: "Which data structure is best suited for implementing an LRU (Least Recently Used) cache efficiently?",
        options: [
          "Array only",
          "Hash map + doubly linked list",
          "Binary search tree",
          "Stack only",
        ],
        correctOptionIndex: 1,
        explanation: "A hash map gives O(1) lookup, and a doubly linked list allows O(1) removal/reordering of recently used items.",
      },
      {
        prompt: "What is the worst-case time complexity of QuickSort?",
        options: ["O(n log n)", "O(n)", "O(n²)", "O(log n)"],
        correctOptionIndex: 2,
        explanation: "QuickSort degrades to O(n²) when the pivot repeatedly splits the array very unevenly (e.g. already sorted input with a naive pivot choice).",
      },
      {
        prompt: "Which traversal of a binary search tree visits nodes in ascending sorted order?",
        options: ["Pre-order", "In-order", "Post-order", "Level-order"],
        correctOptionIndex: 1,
        explanation: "In-order traversal (left, root, right) visits BST nodes in ascending sorted order.",
      },
      {
        prompt: "What is the space complexity of a recursive Fibonacci implementation without memoization, for input n?",
        options: ["O(1)", "O(log n)", "O(n)", "O(2^n)"],
        correctOptionIndex: 2,
        explanation: "Even though it makes 2^n calls, the call stack depth (and thus space) is O(n) since the recursion goes n levels deep.",
      },
    ],
  },
  {
    companyName: "Infosys",
    title: "Infosys Technical MCQs",
    description: "General programming and CS fundamentals in the style of the Infosys Certification exam.",
    difficulty: "EASY",
    durationMinutes: 12,
    questions: [
      {
        prompt: "In object-oriented programming, what does 'encapsulation' primarily refer to?",
        options: [
          "Reusing code across classes",
          "Bundling data and methods that operate on it within one unit",
          "Having multiple forms of a single interface",
          "Creating multiple instances of a class",
        ],
        correctOptionIndex: 1,
        explanation: "Encapsulation is about bundling data and the methods that act on it, and restricting direct access to some of an object's components.",
      },
      {
        prompt: "Which SQL clause is used to filter groups after a GROUP BY?",
        options: ["WHERE", "HAVING", "FILTER", "ORDER BY"],
        correctOptionIndex: 1,
        explanation: "HAVING filters grouped results, while WHERE filters rows before grouping.",
      },
      {
        prompt: "What does DBMS stand for?",
        options: [
          "Data Backup Management System",
          "Database Management System",
          "Data Binary Mapping Service",
          "Distributed Base Management Software",
        ],
        correctOptionIndex: 1,
        explanation: "DBMS = Database Management System, software for creating and managing databases.",
      },
      {
        prompt: "In Java, which keyword is used to prevent a class from being inherited?",
        options: ["static", "final", "private", "abstract"],
        correctOptionIndex: 1,
        explanation: "Declaring a class 'final' prevents it from being subclassed.",
      },
      {
        prompt: "What is the primary purpose of an operating system's scheduler?",
        options: [
          "Managing file storage",
          "Deciding which process runs on the CPU next",
          "Encrypting network traffic",
          "Compiling source code",
        ],
        correctOptionIndex: 1,
        explanation: "The scheduler decides the order in which processes/threads get CPU time.",
      },
    ],
  },
];

module.exports = QUIZZES;
