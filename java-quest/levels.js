/**
 * JavaQuest Curriculum — 15 Interactive Game Levels (Beginner -> Pro) + Sandbox
 * Every level is a playable visual Canvas game!
 */
(function (global) {
  'use strict';

  const TIERS = [
    { id: 1, name: 'Apprentice', label: 'Tier 1 • Beginner', color: '#10b981', minXp: 0 },
    { id: 2, name: 'Scripter', label: 'Tier 2 • Elementary', color: '#00f0ff', minXp: 300 },
    { id: 3, name: 'Architect', label: 'Tier 3 • Intermediate', color: '#a855f7', minXp: 650 },
    { id: 4, name: 'Engineer', label: 'Tier 4 • Advanced', color: '#f59e0b', minXp: 1050 },
    { id: 5, name: 'JVM Grandmaster', label: 'Tier 5 • Pro', color: '#ff2a85', minXp: 1500 }
  ];

  // Grid legend:
  // '.' = empty, '#' = wall, 'G' = gem, 'E' = bug enemy, 'P' = portal goal, '~' = laser hazard (jumpable)
  const LEVELS = [
    // ==================== TIER 1: BEGINNER ====================
    {
      id: 1,
      tier: 1,
      mode: 'grid',
      modeLabel: 'Cyber Grid',
      title: '1. Hello, CyberBot!',
      xp: 100,
      desc: 'Guide CyberBot to the green Portal! Call <code>hero.moveForward();</code> and <code>System.out.println(...)</code> to boot up.',
      concept: 'hero.moveForward();\nSystem.out.println("Booting...");',
      hints: [
        'You need to move forward 4 tiles to reach the Portal.',
        'Call hero.moveForward(); four times, and print a boot message with System.out.println("Go!");'
      ],
      starter: `// Boot up CyberBot & reach the Portal!\nSystem.out.println("CyberBot Online!");\n\nhero.moveForward();\nhero.moveForward();\n// Move 2 more tiles:\n`,
      solution: `System.out.println("CyberBot Online!");\nhero.moveForward();\nhero.moveForward();\nhero.moveForward();\nhero.moveForward();`,
      grid: [
        '#######',
        '#.....#',
        '#S...P#',
        '#.....#',
        '#######'
      ],
      startDir: 0, // 0=Right, 1=Down, 2=Left, 3=Up
      requirePrint: true
    },
    {
      id: 2,
      tier: 1,
      mode: 'grid',
      modeLabel: 'Cyber Grid',
      title: '2. Variables & Gem Dash',
      xp: 100,
      desc: 'Store your steps in an <code>int</code> variable and collect the Data Gem before entering the Portal.',
      concept: 'int steps = 2;\nString tag = "Bot";\nhero.collect();',
      hints: [
        'Move forward 2 tiles to land on the Gem, call hero.collect(), then turnRight() and moveForward().',
        'Use int steps = 2; and hero.turnRight(); after collecting the gem.'
      ],
      starter: `int gemCount = 1;\nString botName = "Nova";\nSystem.out.println(botName + " hunting " + gemCount + " gem!");\n\nhero.moveForward();\nhero.moveForward();\nhero.collect();\n// Turn right and reach the Portal!\n`,
      solution: `int gemCount = 1;\nString botName = "Nova";\nSystem.out.println(botName + " hunting " + gemCount + " gem!");\n\nhero.moveForward();\nhero.moveForward();\nhero.collect();\nhero.turnRight();\nhero.moveForward();\nhero.moveForward();`,
      grid: [
        '#######',
        '#.S.G.#',
        '#..#..#',
        '#...P.#',
        '#######'
      ],
      startDir: 0,
      requireAllGems: true
    },
    {
      id: 3,
      tier: 1,
      mode: 'grid',
      modeLabel: 'Cyber Grid',
      title: '3. If / Else Gatekeeper',
      xp: 120,
      desc: 'A wall blocks the straight path! Use <code>if / else</code> with <code>hero.scanAhead()</code> to dodge it.',
      concept: 'if (hero.scanAhead().equals("wall")) {\n  hero.turnRight();\n} else {\n  hero.moveForward();\n}',
      hints: [
        'Check if hero.scanAhead().equals("wall") — if true, turnRight().',
        'Move forward 1 tile, check scanAhead(), turnRight(), moveForward() twice, turnLeft(), moveForward().'
      ],
      starter: `hero.moveForward();\n\nif (hero.scanAhead().equals("wall")) {\n  // Turn toward the open lane!\n  \n}\nhero.moveForward();\nhero.moveForward();\nhero.turnLeft();\nhero.moveForward();\n`,
      solution: `hero.moveForward();\nif (hero.scanAhead().equals("wall")) {\n  hero.turnRight();\n}\nhero.moveForward();\nhero.moveForward();\nhero.turnLeft();\nhero.moveForward();`,
      grid: [
        '#######',
        '#.S.#.#',
        '#.#...#',
        '#...P.#',
        '#######'
      ],
      startDir: 0
    },

    // ==================== TIER 2: ELEMENTARY ====================
    {
      id: 4,
      tier: 2,
      mode: 'grid',
      modeLabel: 'Cyber Grid',
      title: '4. The For-Loop Bridge',
      xp: 120,
      desc: 'Cross the 5-tile laser bridge and grab every Data Gem using a single <code>for</code> loop!',
      concept: 'for (int i = 0; i < 5; i++) {\n  hero.moveForward();\n  hero.collect();\n}',
      hints: [
        'There are 4 gems in a straight line before the Portal.',
        'Loop 5 times: moveForward() and collect() inside the for loop!'
      ],
      starter: `// Cross the bridge & grab all gems in a loop!\nfor (int i = 0; i < 5; i++) {\n  \n}\n`,
      solution: `for (int i = 0; i < 5; i++) {\n  hero.moveForward();\n  hero.collect();\n}`,
      grid: [
        '#########',
        '#SGGGGP.#',
        '#########'
      ],
      startDir: 0,
      requireAllGems: true
    },
    {
      id: 5,
      tier: 2,
      mode: 'grid',
      modeLabel: 'Cyber Grid',
      title: '5. While Sensor Patrol',
      xp: 130,
      desc: 'Use a <code>while</code> loop to keep moving until <code>hero.scanAhead()</code> sees the <code>"wall"</code>, then blast the Bug!',
      concept: 'while (!hero.scanAhead().equals("wall")) {\n  hero.moveForward();\n}',
      hints: [
        'Inside the while loop, if scanAhead().equals("enemy"), call hero.attack()!',
        'After the loop hits the wall, turnRight() and moveForward() 2 tiles to the Portal.'
      ],
      starter: `while (!hero.scanAhead().equals("wall")) {\n  if (hero.scanAhead().equals("enemy")) {\n    hero.attack();\n  }\n  hero.moveForward();\n}\n// Now turn toward the Portal!\n`,
      solution: `while (!hero.scanAhead().equals("wall")) {\n  if (hero.scanAhead().equals("enemy")) {\n    hero.attack();\n  }\n  hero.moveForward();\n}\nhero.turnRight();\nhero.moveForward();\nhero.moveForward();`,
      grid: [
        '########',
        '#S..E..#',
        '#....#.#',
        '#.....P#',
        '########'
      ],
      startDir: 0
    },
    {
      id: 6,
      tier: 2,
      mode: 'reactor',
      modeLabel: 'FizzBuzz Turret',
      title: '6. FizzBuzz Laser Turret',
      xp: 150,
      desc: 'Energy orbs numbered <code>1..15</code> are charging the core! Fire <code>"FizzBuzz"</code> (%15), <code>"Fizz"</code> (%3), <code>"Buzz"</code> (%5), or the number.',
      concept: 'if (n % 15 == 0) turret.fire("FizzBuzz");\nelse if (n % 3 == 0) turret.fire("Fizz");',
      hints: [
        'Always check n % 15 == 0 FIRST before % 3 or % 5!',
        'For other numbers, call turret.fire(String.valueOf(n)) or turret.fire("" + n);'
      ],
      starter: `// Zap all 15 incoming energy orbs!\nfor (int n = 1; n <= 15; n++) {\n  if (n % 15 == 0) {\n    turret.fire("FizzBuzz");\n  } else if (n % 3 == 0) {\n    // Fire Fizz\n  } else {\n    // Handle Buzz and normal numbers\n  }\n}\n`,
      solution: `for (int n = 1; n <= 15; n++) {\n  if (n % 15 == 0) {\n    turret.fire("FizzBuzz");\n  } else if (n % 3 == 0) {\n    turret.fire("Fizz");\n  } else if (n % 5 == 0) {\n    turret.fire("Buzz");\n  } else {\n    turret.fire("" + n);\n  }\n}`,
      orbs: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],
      expected: (n) => n % 15 === 0 ? 'FizzBuzz' : n % 3 === 0 ? 'Fizz' : n % 5 === 0 ? 'Buzz' : String(n)
    },

    // ==================== TIER 3: INTERMEDIATE ====================
    {
      id: 7,
      tier: 3,
      mode: 'grid',
      modeLabel: 'Cyber Grid',
      title: '7. Method Madness',
      xp: 150,
      desc: 'Write a reusable Java method <code>void dashAndGrab(int count)</code> to sweep the L-shaped vault!',
      concept: 'void dashAndGrab(int count) {\n  for (int i = 0; i < count; i++) { ... }\n}',
      hints: [
        'Inside dashAndGrab, loop count times: hero.moveForward(); hero.collect();',
        'Call dashAndGrab(3); then hero.turnRight(); then dashAndGrab(2);'
      ],
      starter: `void dashAndGrab(int count) {\n  for (int i = 0; i < count; i++) {\n    hero.moveForward();\n    hero.collect();\n  }\n}\n\n// Use your method to collect all gems & reach the Portal!\ndashAndGrab(3);\n`,
      solution: `void dashAndGrab(int count) {\n  for (int i = 0; i < count; i++) {\n    hero.moveForward();\n    hero.collect();\n  }\n}\n\ndashAndGrab(3);\nhero.turnRight();\ndashAndGrab(2);`,
      grid: [
        '#######',
        '#SGGG.#',
        '###.G.#',
        '###.P.#',
        '#######'
      ],
      startDir: 0,
      requireAllGems: true
    },
    {
      id: 8,
      tier: 3,
      mode: 'conveyor',
      modeLabel: 'Power Conveyor',
      title: '8. Array Max Power Cell',
      xp: 160,
      desc: 'Power cells roll along the conveyor! Loop through <code>int[] cells</code> to find the highest charge and call <code>belt.loadMax(max)</code>.',
      concept: 'int[] cells = belt.getCells();\nfor (int c : cells) {\n  if (c > max) max = c;\n}',
      hints: [
        'Start with int max = cells[0]; and loop through each cell.',
        'Call belt.loadMax(max); at the end to power the reactor!'
      ],
      starter: `int[] cells = belt.getCells();\nint max = cells[0];\n\n// Find the strongest power cell!\nfor (int c : cells) {\n  \n}\n\nbelt.loadMax(max);\n`,
      solution: `int[] cells = belt.getCells();\nint max = cells[0];\nfor (int c : cells) {\n  if (c > max) {\n    max = c;\n  }\n}\nbelt.loadMax(max);`,
      cells: [18, 42, 7, 95, 63, 29],
      expectedMax: 95
    },
    {
      id: 9,
      tier: 3,
      mode: 'reactor',
      modeLabel: 'Cipher Gate',
      title: '9. String Cipher Decoder',
      xp: 170,
      desc: 'Decode each scrambled key on the gate! Trim spaces, convert to UPPERCASE, and fire <code>turret.fire(decoded)</code>.',
      concept: 'String clean = raw.trim().toUpperCase();',
      hints: [
        'Use raw.trim().toUpperCase() on each key in keys.',
        'Loop with for (String k : keys) { turret.fire(k.trim().toUpperCase()); }'
      ],
      starter: `String[] keys = {"  alpha ", "beta  ", "  gamma"};\n\nfor (String k : keys) {\n  // Trim spaces & convert to UPPERCASE, then fire!\n  \n}\n`,
      solution: `String[] keys = {"  alpha ", "beta  ", "  gamma"};\nfor (String k : keys) {\n  turret.fire(k.trim().toUpperCase());\n}`,
      orbs: ['  alpha ', 'beta  ', '  gamma'],
      expected: (s) => String(s).trim().toUpperCase()
    },

    // ==================== TIER 4: ADVANCED ====================
    {
      id: 10,
      tier: 4,
      mode: 'boss',
      modeLabel: 'OOP Boss Battle',
      title: '10. Forge a CyberBot Class',
      xp: 200,
      desc: 'Build a real Java <code>class CyberBot</code> with <code>hp</code> &amp; <code>power</code>, then deploy it to defeat the 100-HP Bug Boss!',
      concept: 'class CyberBot {\n  int power;\n  CyberBot(int p) { this.power = p; }\n  int strike() { return this.power; }\n}',
      hints: [
        'Give CyberBot a constructor CyberBot(int power) and a strike() method returning power.',
        'Create CyberBot bot = new CyberBot(35); and call arena.attackBoss(bot.strike()); 3 times!'
      ],
      starter: `class CyberBot {\n  String name;\n  int power;\n\n  CyberBot(String name, int power) {\n    this.name = name;\n    this.power = power;\n  }\n\n  int strike() {\n    return this.power;\n  }\n}\n\nCyberBot bot = new CyberBot("Titan", 35);\n// Attack the 100-HP Boss until it falls!\n`,
      solution: `class CyberBot {\n  String name;\n  int power;\n  CyberBot(String name, int power) {\n    this.name = name;\n    this.power = power;\n  }\n  int strike() {\n    return this.power;\n  }\n}\n\nCyberBot bot = new CyberBot("Titan", 35);\nfor (int i = 0; i < 3; i++) {\n  arena.attackBoss(bot.strike());\n}`,
      bossHp: 100,
      bossName: 'NullPointer Dragon'
    },
    {
      id: 11,
      tier: 4,
      mode: 'boss',
      modeLabel: 'Quantum Recursion',
      title: '11. Recursion Rift',
      xp: 200,
      desc: 'Charge the Quantum Cannon using a recursive <code>factorial(int n)</code> method and blast the 120-HP Rift Core!',
      concept: 'int factorial(int n) {\n  if (n <= 1) return 1;\n  return n * factorial(n - 1);\n}',
      hints: [
        'Base case: if (n <= 1) return 1;',
        'Recursive step: return n * factorial(n - 1); then call arena.attackBoss(factorial(5));'
      ],
      starter: `int factorial(int n) {\n  if (n <= 1) return 1;\n  // Return n * factorial(n - 1)\n  return 1;\n}\n\nint blast = factorial(5); // 5! = 120\nSystem.out.println("Quantum Blast: " + blast);\narena.attackBoss(blast);\n`,
      solution: `int factorial(int n) {\n  if (n <= 1) return 1;\n  return n * factorial(n - 1);\n}\n\nint blast = factorial(5);\nSystem.out.println("Quantum Blast: " + blast);\narena.attackBoss(blast);`,
      bossHp: 120,
      bossName: 'StackOverflow Core'
    },
    {
      id: 12,
      tier: 4,
      mode: 'conveyor',
      modeLabel: 'HashMap Vault',
      title: '12. HashMap Two-Sum Vault',
      xp: 220,
      desc: 'Unlock the vault! Use a <code>HashMap&lt;Integer, Integer&gt;</code> to find the two cells that sum to <code>100</code> and call <code>belt.unlockPair(a, b)</code>.',
      concept: 'HashMap<Integer, Integer> seen = new HashMap<>();\nseen.put(num, i);\nseen.containsKey(need)',
      hints: [
        'For each num, compute int need = 100 - num;',
        'If seen.containsKey(need), call belt.unlockPair(need, num);!'
      ],
      starter: `int[] cells = belt.getCells();\nHashMap<Integer, Integer> seen = new HashMap<>();\n\nfor (int i = 0; i < cells.length; i++) {\n  int num = cells[i];\n  int need = 100 - num;\n  // Check if 'need' is in seen, else put num!\n  \n}\n`,
      solution: `int[] cells = belt.getCells();\nHashMap<Integer, Integer> seen = new HashMap<>();\nfor (int i = 0; i < cells.length; i++) {\n  int num = cells[i];\n  int need = 100 - num;\n  if (seen.containsKey(need)) {\n    belt.unlockPair(need, num);\n    break;\n  }\n  seen.put(num, i);\n}`,
      cells: [14, 37, 63, 22, 85],
      targetSum: 100
    },

    // ==================== TIER 5: PRO ====================
    {
      id: 13,
      tier: 5,
      mode: 'conveyor',
      modeLabel: 'Stream Factory',
      title: '13. Java Stream Pipeline',
      xp: 240,
      desc: 'Filter out defective packets (&lt; 50), double the survivors with <code>.map()</code>, and ship them via <code>belt.ship(result)</code>!',
      concept: 'var out = packets.stream()\n  .filter(x -> x >= 50)\n  .map(x -> x * 2)\n  .toList();',
      hints: [
        'Chain .filter(x -> x >= 50).map(x -> x * 2).toList() on packets.stream().',
        'Pass the resulting list to belt.ship(result);'
      ],
      starter: `var packets = List.of(20, 55, 10, 80, 50);\n\nvar result = packets.stream()\n  // Filter >= 50 and double each value!\n  .toList();\n\nbelt.ship(result);\n`,
      solution: `var packets = List.of(20, 55, 10, 80, 50);\nvar result = packets.stream()\n  .filter(x -> x >= 50)\n  .map(x -> x * 2)\n  .toList();\nbelt.ship(result);`,
      cells: [20, 55, 10, 80, 50],
      expectedList: [110, 160, 100]
    },
    {
      id: 14,
      tier: 5,
      mode: 'shield',
      modeLabel: 'Exception Shield',
      title: '14. Try / Catch Shield',
      xp: 240,
      desc: 'Corrupted strings mixed with numbers are hitting your shield! Parse with <code>Integer.parseInt(p)</code> inside <code>try/catch</code>.',
      concept: 'try {\n  shield.absorb(Integer.parseInt(p));\n} catch (Exception e) {\n  shield.deflect();\n}',
      hints: [
        'Wrap Integer.parseInt(p) inside try { ... }.',
        'In catch (Exception e) { shield.deflect(); } to block corrupted packets!'
      ],
      starter: `String[] incoming = {"42", "ERR_X", "99", "BAD_PKT", "15"};\n\nfor (String p : incoming) {\n  try {\n    // Parse p and call shield.absorb(...)\n    \n  } catch (Exception e) {\n    // Deflect corrupted packet!\n    \n  }\n}\n`,
      solution: `String[] incoming = {"42", "ERR_X", "99", "BAD_PKT", "15"};\nfor (String p : incoming) {\n  try {\n    int val = Integer.parseInt(p);\n    shield.absorb(val);\n  } catch (Exception e) {\n    shield.deflect();\n  }\n}`,
      packets: ['42', 'ERR_X', '99', 'BAD_PKT', '15']
    },
    {
      id: 15,
      tier: 5,
      mode: 'grid',
      modeLabel: 'Final Boss Maze',
      title: '15. Autonomous Maze Solver',
      xp: 300,
      desc: 'Final Boss! Write a wall-following algorithm using <code>while</code>, <code>hero.scanAhead()</code>, and methods to escape the cyber labyrinth!',
      concept: 'while (!hero.atGoal()) {\n  if (hero.scanAhead().equals("wall")) hero.turnRight();\n  else hero.moveForward();\n}',
      hints: [
        'Try the right-hand rule or check scanAhead(): if it is "enemy", attack(); if "wall", turnRight(); else moveForward() & collect().',
        'A simple loop checking if (!hero.scanAhead().equals("wall")) moveForward() else turnRight() solves this spiral!'
      ],
      starter: `// Escape the Final Boss Labyrinth!\nwhile (!hero.atGoal()) {\n  String ahead = hero.scanAhead();\n  if (ahead.equals("enemy")) {\n    hero.attack();\n  } else if (ahead.equals("wall")) {\n    hero.turnRight();\n  } else {\n    hero.moveForward();\n    hero.collect();\n  }\n}\nSystem.out.println("JVM GRANDMASTER UNLOCKED!");\n`,
      solution: `while (!hero.atGoal()) {\n  String ahead = hero.scanAhead();\n  if (ahead.equals("enemy")) {\n    hero.attack();\n  } else if (ahead.equals("wall")) {\n    hero.turnRight();\n  } else {\n    hero.moveForward();\n    hero.collect();\n  }\n}`,
      grid: [
        '#########',
        '#S..G..E#',
        '#######.#',
        '#P.G..#.#',
        '#.###.#.#',
        '#...G...#',
        '#########'
      ],
      startDir: 0
    }
  ];

  const SANDBOX_LEVEL = {
    id: 0,
    tier: 5,
    mode: 'grid',
    modeLabel: 'Free Sandbox',
    title: 'Free Java Sandbox',
    xp: 0,
    desc: 'Experiment freely! Write any Java classes, loops, Streams, HashMaps, or control CyberBot on the open arena.',
    concept: 'hero.moveForward(); hero.turnRight();\nvar list = List.of(1, 2, 3);',
    hints: ['Try writing a loop or a custom class and watch CyberBot + Console!'],
    starter: `// Free Java Playground!\nSystem.out.println("Welcome to the JavaQuest Sandbox!");\n\nfor (int i = 0; i < 3; i++) {\n  hero.moveForward();\n  hero.collect();\n}\nhero.turnRight();\nhero.moveForward();\n`,
    solution: '',
    grid: [
      '#########',
      '#S.G.G..#',
      '#..#.#..#',
      '#..G.E.P#',
      '#.......#',
      '#########'
    ],
    startDir: 0,
    isSandbox: true
  };

  global.JavaCurriculum = { TIERS, LEVELS, SANDBOX_LEVEL };
})(window);
