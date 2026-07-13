/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Topic, Badge, ShopItem } from '../types';

export const MATH_TOPICS: Topic[] = [
  {
    id: 'quadratic-functions',
    title: 'Functions & Quadratics',
    description: 'Master function mapping, domain & range, roots of quadratic equations, and completing the square.',
    iconName: 'Activity',
    lessons: [
      {
        id: 'quad-1',
        topicId: 'quadratic-functions',
        title: 'Quadratic Equations & Roots',
        description: 'Learn to find roots by factoring, and understand the types of roots using the discriminant.',
        questions: [
          {
            id: 'q-quad-1-1',
            type: 'multiple-choice',
            questionText: 'Find the roots of the quadratic equation: x² - 5x + 6 = 0',
            expression: 'x^2 - 5x + 6 = 0',
            options: [
              'x = 2, 3',
              'x = -2, -3',
              'x = 1, 6',
              'x = -1, -6'
            ],
            correctAnswer: 'x = 2, 3',
            hints: [
              'Can you find two numbers that multiply to 6 and add up to -5?',
              'Factor the equation into (x - a)(x - b) = 0. What are a and b?'
            ],
            explanation: 'Factorizing the equation yields (x - 2)(x - 3) = 0. Therefore, the roots are x = 2 and x = 3.'
          },
          {
            id: 'q-quad-1-2',
            type: 'multiple-choice',
            questionText: 'What is the condition for a quadratic equation ax² + bx + c = 0 to have two real and equal roots?',
            expression: 'ax^2 + bx + c = 0',
            options: [
              'b² - 4ac = 0',
              'b² - 4ac > 0',
              'b² - 4ac < 0',
              'b² - 4ac ≥ 0'
            ],
            correctAnswer: 'b² - 4ac = 0',
            hints: [
              'The nature of roots is determined by the discriminant (b² - 4ac).',
              'Equal roots mean there is only one unique solution, so the term under the square root in the quadratic formula must be zero.'
            ],
            explanation: 'The discriminant determines the nature of the roots. For real and equal roots, b² - 4ac = 0.'
          },
          {
            id: 'q-quad-1-3',
            type: 'true-false',
            questionText: 'True or False: If the discriminant (b² - 4ac) of a quadratic equation is less than 0, the equation has real roots.',
            expression: 'b^2 - 4ac < 0',
            options: ['True', 'False'],
            correctAnswer: 'False',
            hints: [
              'If b² - 4ac is negative, you would be taking the square root of a negative number in the quadratic formula.',
              'A negative discriminant means no real intersection with the x-axis, thus no real roots.'
            ],
            explanation: 'When the discriminant is less than zero, the roots are complex/imaginary, meaning there are no real roots. Thus, the statement is False.'
          },
          {
            id: 'q-quad-1-4',
            type: 'multiple-choice',
            questionText: 'Express x² - 4x + 7 in the form of (x - h)² + k (Completing the Square).',
            expression: 'x^2 - 4x + 7',
            options: [
              '(x - 2)² + 3',
              '(x - 2)² + 7',
              '(x + 2)² + 3',
              '(x - 4)² + 3'
            ],
            correctAnswer: '(x - 2)² + 3',
            hints: [
              'Take half of the x-coefficient (-4), square it, and then add and subtract it.',
              'x² - 4x + 4 - 4 + 7 = (x - 2)² - 4 + 7. Simplify the remaining constant!'
            ],
            explanation: 'By completing the square: x² - 4x + 7 = (x² - 4x + 4) - 4 + 7 = (x - 2)² + 3.'
          }
        ]
      },
      {
        id: 'quad-2',
        topicId: 'quadratic-functions',
        title: 'Composite and Inverse Functions',
        description: 'Understand mapping and how to compose or invert mathematical functions.',
        questions: [
          {
            id: 'q-quad-2-1',
            type: 'multiple-choice',
            questionText: 'For the function f(x) = 2x + 3, find the inverse function f⁻¹(x).',
            expression: 'f(x) = 2x + 3 \\implies f^{-1}(x) = ?',
            options: [
              '(x - 3) / 2',
              '(x + 3) / 2',
              '2x - 3',
              '3x + 2'
            ],
            correctAnswer: '(x - 3) / 2',
            hints: [
              'Let y = 2x + 3. Rearrange the equation to make x the subject.',
              'y - 3 = 2x, so x = (y - 3)/2. Now swap x and y!'
            ],
            explanation: 'Setting y = 2x + 3, we subtract 3 to get y - 3 = 2x, and divide by 2 to get x = (y - 3)/2. Replacing y with x gives f⁻¹(x) = (x - 3)/2.'
          },
          {
            id: 'q-quad-2-2',
            type: 'multiple-choice',
            questionText: 'If f(x) = 3x and g(x) = x + 2, find the composite function fg(x).',
            expression: 'f(x)=3x, \\, g(x)=x+2 \\implies fg(x) = ?',
            options: [
              '3x + 6',
              '3x + 2',
              '3x(x + 2)',
              'x + 5'
            ],
            correctAnswer: '3x + 6',
            hints: [
              'fg(x) means we substitute the entire function g(x) into f(x).',
              'f(g(x)) = f(x + 2). Replace x in f(x) with (x + 2).'
            ],
            explanation: 'fg(x) = f(g(x)) = f(x + 2) = 3(x + 2) = 3x + 6.'
          }
        ]
      }
    ]
  },
  {
    id: 'coordinate-geometry',
    title: 'Coordinate Geometry',
    description: 'Learn midpoints, distance formulas, parallel/perpendicular lines, and coordinate proofs.',
    iconName: 'Compass',
    lessons: [
      {
        id: 'coord-1',
        topicId: 'coordinate-geometry',
        title: 'Lines & Gradients',
        description: 'Understand gradient formulas, parallel/perpendicular lines, and finding line equations.',
        questions: [
          {
            id: 'q-coord-1-1',
            type: 'multiple-choice',
            questionText: 'Find the gradient (slope) of the line parallel to the line 3x - 2y = 6.',
            expression: '3x - 2y = 6',
            options: [
              '3/2',
              '-3/2',
              '3',
              '-2'
            ],
            correctAnswer: '3/2',
            hints: [
              'Express the given equation in the slope-intercept form: y = mx + c.',
              '3x - 6 = 2y, which simplifies to y = (3/2)x - 3. What is the coefficient of x?'
            ],
            explanation: 'Rewriting 3x - 2y = 6 as y = (3/2)x - 3, we find the gradient m = 3/2. Since parallel lines have the same gradient, the answer is 3/2.'
          },
          {
            id: 'q-coord-1-2',
            type: 'multiple-choice',
            questionText: 'The gradients of two perpendicular lines m₁ and m₂ satisfy which relation?',
            expression: 'm_1 \\perp m_2',
            options: [
              'm₁ · m₂ = -1',
              'm₁ = m₂',
              'm₁ · m₂ = 1',
              'm₁ + m₂ = 0'
            ],
            correctAnswer: 'm₁ · m₂ = -1',
            hints: [
              'Perpendicular gradients are negative reciprocals of each other.',
              'If one line goes up and the other goes down at a 90-degree angle, their product is always a negative integer.'
            ],
            explanation: 'Perpendicular lines have gradients that are negative reciprocals: m₁ = -1/m₂, which means m₁ · m₂ = -1.'
          },
          {
            id: 'q-coord-1-3',
            type: 'multiple-choice',
            questionText: 'Calculate the distance between points A(1, 2) and B(4, 6).',
            expression: 'A(1, 2), \\, B(4, 6)',
            options: [
              '5',
              '6',
              '25',
              '7'
            ],
            correctAnswer: '5',
            hints: [
              'Use the distance formula: d = √[(x₂ - x₁)² + (y₂ - y₁)²].',
              'd = √[(4 - 1)² + (6 - 2)²] = √[3² + 4²]. Simplify!'
            ],
            explanation: 'Using the distance formula: d = √[(4-1)² + (6-2)²] = √[3² + 4²] = √[9 + 16] = √25 = 5.'
          },
          {
            id: 'q-coord-1-4',
            type: 'input',
            questionText: 'Find the midpoint between points P(2, 5) and Q(8, -1). Write your answer in the form: (x, y)',
            expression: 'P(2, 5), \\, Q(8, -1)',
            correctAnswer: '(5, 2)',
            hints: [
              'Use the midpoint formula: M = ((x₁ + x₂)/2, (y₁ + y₂)/2).',
              'M = ((2 + 8)/2, (5 + (-1))/2). Simplify these fractions!'
            ],
            explanation: 'The midpoint is ((2 + 8)/2, (5 - 1)/2) = (10/2, 4/2) = (5, 2).'
          }
        ]
      }
    ]
  },
  {
    id: 'trigonometric-functions',
    title: 'Trigonometric Functions',
    description: 'Explore trigonometric identities, graphs, amplitude, and solving trig equations.',
    iconName: 'ChevronRight',
    lessons: [
      {
        id: 'trig-1',
        topicId: 'trigonometric-functions',
        title: 'Trig Identities & Solving',
        description: 'Learn basic trig identities like sin²θ + cos²θ = 1 and solve simple equations.',
        questions: [
          {
            id: 'q-trig-1-1',
            type: 'multiple-choice',
            questionText: 'Simplify the trigonometric expression: sin²θ + cos²θ',
            expression: '\\sin^2\\theta + \\cos^2\\theta',
            options: [
              '1',
              '0',
              'tan²θ',
              'sin 2θ'
            ],
            correctAnswer: '1',
            hints: [
              'This is the fundamental Pythagorean identity in trigonometry.',
              'In a right-angled triangle with hypotenuse 1, sin(θ) is the opposite side and cos(θ) is the adjacent side. Use a² + b² = c².'
            ],
            explanation: 'According to the fundamental Pythagorean identity, sin²θ + cos²θ = 1 for any angle θ.'
          },
          {
            id: 'q-trig-1-2',
            type: 'multiple-choice',
            questionText: 'Solve cos x = 0.5 for the acute angle range (0° ≤ x ≤ 90°).',
            expression: '\\cos x = 0.5',
            options: [
              '60°',
              '30°',
              '45°',
              '90°'
            ],
            correctAnswer: '60°',
            hints: [
              'What is the inverse cosine of 0.5?',
              'Recall your special right triangles (30-60-90 triangle).'
            ],
            explanation: 'cos(60°) = 0.5, so for the range 0° to 90°, x = 60°.'
          },
          {
            id: 'q-trig-1-3',
            type: 'multiple-choice',
            questionText: 'Find the amplitude of the trigonometric graph y = 3 sin(2x) + 1.',
            expression: 'y = 3 \\sin(2x) + 1',
            options: [
              '3',
              '2',
              '1',
              '4'
            ],
            correctAnswer: '3',
            hints: [
              'The standard form of a trigonometric equation is y = A sin(Bx) + D.',
              'The amplitude is the absolute value of the vertical scaling multiplier A.'
            ],
            explanation: 'In the equation y = 3 sin(2x) + 1, the multiplier in front of the sine term is 3, which is the amplitude.'
          }
        ]
      }
    ]
  },
  {
    id: 'differentiation',
    title: 'Differentiation (Calculus)',
    description: 'Learn power rule, rate of change, tangents/normals, and stationary points.',
    iconName: 'TrendingUp',
    lessons: [
      {
        id: 'diff-1',
        topicId: 'differentiation',
        title: 'The Power Rule',
        description: 'Understand the concept of gradients of curves and apply the power rule of differentiation.',
        questions: [
          {
            id: 'q-diff-1-1',
            type: 'multiple-choice',
            questionText: 'Find the derivative of y = 3x⁴ - 5x + 2 with respect to x.',
            expression: 'y = 3x^4 - 5x + 2 \\implies \\frac{dy}{dx} = ?',
            options: [
              '12x³ - 5',
              '12x³',
              '3x³ - 5',
              '12x⁴ - 5'
            ],
            correctAnswer: '12x³ - 5',
            hints: [
              'Use the Power Rule: d/dx(ax^n) = anx^(n-1).',
              'Differentiating 3x⁴ gives 3 * 4x³ = 12x³. Differentiating -5x gives -5. Constants differentiate to 0.'
            ],
            explanation: 'Using the power rule: d/dx(3x⁴) = 12x³, d/dx(-5x) = -5, and d/dx(2) = 0. Summing these gives 12x³ - 5.'
          },
          {
            id: 'q-diff-1-2',
            type: 'input',
            questionText: 'What is the gradient (slope) of the curve y = x² - 4x at the point where x = 3? Enter a single integer.',
            expression: 'y = x^2 - 4x \\text{ at } x=3',
            correctAnswer: '2',
            hints: [
              'First, find dy/dx of the curve.',
              'dy/dx = 2x - 4. Now substitute x = 3 into this derivative.'
            ],
            explanation: 'The derivative is dy/dx = 2x - 4. Substituting x = 3 gives: 2(3) - 4 = 6 - 4 = 2.'
          },
          {
            id: 'q-diff-1-3',
            type: 'multiple-choice',
            questionText: 'Find the derivative of f(x) = sin(2x).',
            expression: 'f(x) = \\sin(2x) \\implies f\'(x) = ?',
            options: [
              '2 cos(2x)',
              'cos(2x)',
              '-2 cos(2x)',
              '2 sin(x)'
            ],
            correctAnswer: '2 cos(2x)',
            hints: [
              'Use the Chain Rule: differentiate the outer function (sin) first, then multiply by the derivative of the inner function (2x).',
              'Derivative of sin(u) is cos(u) * du/dx.'
            ],
            explanation: 'Using the chain rule: d/dx(sin(2x)) = cos(2x) · d/dx(2x) = 2 cos(2x).'
          }
        ]
      }
    ]
  },
  {
    id: 'integration',
    title: 'Integration (Calculus)',
    description: 'Master indefinite and definite integrals, area under curves, and volumes of revolution.',
    iconName: 'Layers',
    lessons: [
      {
        id: 'int-1',
        topicId: 'integration',
        title: 'Reverse Power Rule & Area',
        description: 'Learn the reverse of differentiation to find functions from their derivatives and find areas under curves.',
        questions: [
          {
            id: 'q-int-1-1',
            type: 'multiple-choice',
            questionText: 'Integrate the expression: ∫ (6x² - 4x) dx',
            expression: '\\int (6x^2 - 4x) \\, dx',
            options: [
              '2x³ - 2x² + C',
              '6x³ - 4x² + C',
              '2x³ - 4x + C',
              '3x³ - 2x² + C'
            ],
            correctAnswer: '2x³ - 2x² + C',
            hints: [
              'Apply the Integration Power Rule: ∫ x^n dx = [x^(n+1)] / (n+1) for n ≠ -1.',
              '∫ 6x² dx = 6(x³/3) = 2x³. ∫ -4x dx = -4(x²/2) = -2x².'
            ],
            explanation: 'Integrating term by term: ∫ 6x² dx = 6 · (x³/3) = 2x³, and ∫ -4x dx = -4 · (x²/2) = -2x². Don\'t forget to add the constant of integration, + C.'
          },
          {
            id: 'q-int-1-2',
            type: 'input',
            questionText: 'Evaluate the definite integral: ∫₁³ 2x dx. Enter a single integer.',
            expression: '\\get-integral_1^3 2x \\, dx',
            correctAnswer: '8',
            hints: [
              'First, find the indefinite integral of 2x, which is x².',
              'Now evaluate x² from 1 to 3: (3)² - (1)². Compute this subtraction!'
            ],
            explanation: 'The integral of 2x is x². Evaluating from 1 to 3 gives: [x²]₁³ = 3² - 1² = 9 - 1 = 8.'
          }
        ]
      }
    ]
  }
];

export const BADGES: Badge[] = [
  {
    id: 'badge-1',
    title: 'Warm-Up Master',
    description: 'Earn 30 XP to jumpstart your Additional Mathematics journey.',
    iconName: 'Flame',
    unlockedAtXp: 30
  },
  {
    id: 'badge-2',
    title: 'Algebra Adept',
    description: 'Earn 100 XP to prove your algebraic mastery.',
    iconName: 'Award',
    unlockedAtXp: 100
  },
  {
    id: 'badge-3',
    title: 'Calculus Conqueror',
    description: 'Earn 250 XP, showing serious skill in Limits, Derivatives, & Integrals.',
    iconName: 'Cpu',
    unlockedAtXp: 250
  },
  {
    id: 'badge-4',
    title: 'Math Grandmaster',
    description: 'Accumulate 500 XP. You are a legendary high-school problem solver!',
    iconName: 'Trophy',
    unlockedAtXp: 500
  }
];

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'shop-hearts',
    title: 'Heart Refill',
    description: 'Fully restore your Hearts back to 5. Never stop learning!',
    cost: 50,
    iconName: 'Heart',
    type: 'heart_refill'
  },
  {
    id: 'shop-freeze',
    title: 'Streak Freeze',
    description: 'Protects your streak for 1 day if you miss doing a lesson.',
    cost: 150,
    iconName: 'Snowflake',
    type: 'streak_freeze'
  },
  {
    id: 'shop-avatar-owl',
    title: 'Golden Owl Avatar',
    description: 'Equip a special shiny gold Numoria Avatar in your profile!',
    cost: 200,
    iconName: 'UserCheck',
    type: 'custom_avatar'
  }
];
