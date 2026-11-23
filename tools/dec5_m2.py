#!/usr/bin/env python3

m2_questions = [
    {
        "id": "dec5-m2-01",
        "section": "Math",
        "domain": "Algebra",
        "skill": "Linear equations in one variable",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>If \\(p + 61 = 66\\), what is the value of \\(p\\)?</p>",
        "choices": [
            "5",
            "6",
            "55",
            "127"
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. Subtract 61 from both sides of the equation: \\(p = 66 - 61 = 5\\).</p>"
    },
    {
        "id": "dec5-m2-02",
        "section": "Math",
        "domain": "Problem-Solving and Data Analysis",
        "skill": "Two-variable data: models and scatterplots",
        "difficulty": "Easy",
        "band": 3,
        "type": "spr",
        "stimulus": "<p>A researcher models the chirp frequency of snowy tree crickets using the line of best fit \\(y = 4x - 156\\), where \\(y\\) is the number of chirps per minute and \\(x\\) is the ambient temperature in degrees Fahrenheit (°F) for \\(x \\ge 40\\).</p>",
        "stem": "<p>According to this model, what is the estimated chirp frequency, in chirps per minute, when the ambient temperature is 44°F?</p>",
        "choices": [],
        "answer": ["20"],
        "rationale": "<p>The correct answer is 20. Substitute \\(x = 44\\) into the model:<br>\\(y = 4(44) - 156 = 176 - 156 = 20\\) chirps per minute.</p>"
    },
    {
        "id": "dec5-m2-03",
        "section": "Math",
        "domain": "Problem-Solving and Data Analysis",
        "skill": "Ratios, rates, proportional relationships, and units",
        "difficulty": "Easy",
        "band": 3,
        "type": "spr",
        "stimulus": "",
        "stem": "<p>If \\(\\frac{72}{m} = \\frac{2}{18}\\), what is the value of \\(m\\)?</p>",
        "choices": [],
        "answer": ["648"],
        "rationale": "<p>The correct answer is 648. Cross-multiplying gives \\(2m = 72 \\times 18\\). Since \\(72 \\times 18 = 1,296\\), dividing by 2 yields \\(m = \\frac{1,296}{2} = 648\\).</p>"
    },
    {
        "id": "dec5-m2-04",
        "section": "Math",
        "domain": "Algebra",
        "skill": "Linear equations in two variables",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>A shipment consists of \\(x\\) 5-pound boxes and \\(y\\) 10-pound boxes. The total weight of the shipment is 360 pounds, represented by the equation \\(5x + 10y = 360\\). If there are 23 10-pound boxes in the shipment, how many 5-pound boxes are there?</p>",
        "choices": [
            "13",
            "20",
            "23",
            "26"
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. Substitute \\(y = 23\\) into the equation: \\(5x + 10(23) = 360 \\implies 5x + 230 = 360\\). Subtract 230 from both sides: \\(5x = 130\\). Divide by 5: \\(x = \\frac{130}{5} = 26\\).</p>"
    },
    {
        "id": "dec5-m2-05",
        "section": "Math",
        "domain": "Algebra",
        "skill": "Linear inequalities in one or two variables",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>A rectangular garden has a length of 45 feet and a width of \\(x\\) feet. The perimeter of the garden is at most 150 feet. Which inequality represents this situation?</p>",
        "choices": [
            "\\(x + 45 \\le 150\\)",
            "\\(2x + 45 \\le 150\\)",
            "\\(2x + 90 \\le 150\\)",
            "\\(x + 90 \\le 150\\)"
        ],
        "answer": ["C"],
        "rationale": "<p>Choice C is correct. The perimeter of a rectangle is given by \\(2(\\text{length}) + 2(\\text{width}) = 2(45) + 2x = 90 + 2x\\). Since the perimeter is at most 150 feet, the inequality is \\(2x + 90 \\le 150\\).</p>"
    },
    {
        "id": "dec5-m2-06",
        "section": "Math",
        "domain": "Problem-Solving and Data Analysis",
        "skill": "One-variable data: distributions and measures of center and spread",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "<p style=\"text-align: center; font-weight: bold;\">5, 12, 18, 22, 27, 31, 38</p>",
        "stem": "<p>What is the range of the given data set?</p>",
        "choices": [
            "33",
            "38",
            "23",
            "5"
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. The range of a data set is the difference between the maximum value and the minimum value. The maximum value is 38 and the minimum value is 5. Therefore, the range is \\(38 - 5 = 33\\).</p>"
    },
    {
        "id": "dec5-m2-07",
        "section": "Math",
        "domain": "Algebra",
        "skill": "Linear equations in two variables",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>In a trivia game, each single-point question is worth 1 point and each bonus question is worth 2 points. A contestant answered \\(x\\) single-point questions and \\(y\\) bonus questions correctly for a total score of 56 points. Which equation represents this situation?</p>",
        "choices": [
            "\\(2x + y = 56\\)",
            "\\(x + 2y = 56\\)",
            "\\(xy = 56\\)",
            "\\(x + y = 56\\)"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. Answering \\(x\\) 1-point questions contributes \\(1x = x\\) points, and answering \\(y\\) 2-point bonus questions contributes \\(2y\\) points. The total score is the sum of these, so \\(x + 2y = 56\\).</p>"
    },
    {
        "id": "dec5-m2-08",
        "section": "Math",
        "domain": "Geometry and Trigonometry",
        "skill": "Lines, angles, and triangles",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>In the \\(xy\\)-plane, line \\(r\\) is parallel to line \\(s\\), and line \\(t\\) is a transversal intersecting both lines. If one of the acute angles formed by line \\(r\\) and line \\(t\\) has a measure of 54°, what is the measure of the alternate interior angle formed by line \\(s\\) and line \\(t\\)?</p>",
        "choices": [
            "36°",
            "54°",
            "126°",
            "144°"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. When two parallel lines are cut by a transversal, alternate interior angles are congruent (equal in measure). Therefore, the alternate interior angle also measures 54°.</p>"
    },
    {
        "id": "dec5-m2-09",
        "section": "Math",
        "domain": "Advanced Math",
        "skill": "Nonlinear functions",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>What is the \\(y\\)-intercept of the graph of \\(y = 6x^2 + 7x + 21\\) in the \\(xy\\)-plane?</p>",
        "choices": [
            "\\((21, 0)\\)",
            "\\((0, 21)\\)",
            "\\((0, 6)\\)",
            "\\((0, 7)\\)"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. The \\(y\\)-intercept of a graph occurs where \\(x = 0\\). Substituting \\(x = 0\\) into the equation yields \\(y = 6(0)^2 + 7(0) + 21 = 21\\). Thus, the \\(y\\)-intercept is \\((0, 21)\\).</p>"
    },
    {
        "id": "dec5-m2-10",
        "section": "Math",
        "domain": "Geometry and Trigonometry",
        "skill": "Lines, angles, and triangles",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>Parallelogram \\(ABCD\\) is similar to parallelogram \\(WXYZ\\), where vertices \\(A, B, C, D\\) correspond to vertices \\(W, X, Y, Z\\), respectively. If the measure of angle \\(A\\) is 45°, what is the measure of angle \\(W\\)?</p>",
        "choices": [
            "45°",
            "90°",
            "135°",
            "180°"
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. In similar geometric figures, corresponding angles are congruent (equal in measure). Since angle \\(A\\) corresponds to angle \\(W\\), the measure of angle \\(W\\) is equal to the measure of angle \\(A\\), which is 45°.</p>"
    },
    {
        "id": "dec5-m2-11",
        "section": "Math",
        "domain": "Geometry and Trigonometry",
        "skill": "Area and volume",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>The area of a rectangle is 370 square centimeters. If the length of the rectangle is 10 centimeters, what is the width, in centimeters, of the rectangle?</p>",
        "choices": [
            "37",
            "74",
            "185",
            "360"
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. The area of a rectangle is given by \\(\\text{Area} = \\text{length} \\times \\text{width}\\). Substituting the given values: \\(370 = 10 \\times \\text{width} \\implies \\text{width} = \\frac{370}{10} = 37\\) centimeters.</p>"
    },
    {
        "id": "dec5-m2-12",
        "section": "Math",
        "domain": "Algebra",
        "skill": "Linear equations in one variable",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>A 200-gram sample of delta metal consists of 110 grams of copper, \\(z\\) grams of zinc, and 5.2 grams of iron, with no other elements present. What is the value of \\(z\\)?</p>",
        "choices": [
            "74.8",
            "80.2",
            "82.4",
            "84.8"
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. The total mass is the sum of the components: \\(110 + z + 5.2 = 200\\). Simplifying the left side gives \\(z + 115.2 = 200\\). Subtracting 115.2 from 200 yields \\(z = 200 - 115.2 = 84.8\\).</p>"
    },
    {
        "id": "dec5-m2-13",
        "section": "Math",
        "domain": "Geometry and Trigonometry",
        "skill": "Lines, angles, and triangles",
        "difficulty": "Hard",
        "band": 6,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>Consider triangles \\(ABC\\) and \\(DEF\\). Which of the following statements alone is sufficient to prove that triangle \\(ABC\\) is congruent to triangle \\(DEF\\)?</p><ol style=\"margin: 8px 0; padding-left: 24px;\"><li>The measures of angle \\(A\\) and angle \\(D\\) are equal, the measures of angle \\(B\\) and angle \\(E\\) are equal, and side length \\(AB = DE\\).</li><li>The measures of angle \\(A\\) and angle \\(D\\) are equal, the measures of angle \\(B\\) and angle \\(E\\) are equal, and the measures of angle \\(C\\) and angle \\(F\\) are equal.</li></ol>",
        "choices": [
            "Neither statement is sufficient.",
            "Statement II is sufficient, but Statement I is not.",
            "Both statements together are sufficient, but neither alone is sufficient.",
            "Statement I is sufficient, but Statement II is not."
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. Statement I provides two pairs of congruent angles and the included congruent side (ASA congruence criterion), which is sufficient to establish triangle congruence. Statement II provides only three pairs of congruent angles (AAA criterion), which establishes that the triangles are similar, but not necessarily congruent (one could be an enlargement or reduction of the other). Thus, Statement I is sufficient, but Statement II is not.</p>"
    },
    {
        "id": "dec5-m2-14",
        "section": "Math",
        "domain": "Geometry and Trigonometry",
        "skill": "Right triangles and trigonometry",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>An angle has a measure of \\((22 \\times 180)^\\circ\\). What is the radian measure of this angle?</p>",
        "choices": [
            "\\(11\\pi\\)",
            "\\(\\frac{22}{\\pi}\\)",
            "\\(22\\pi\\)",
            "\\(44\\pi\\)"
        ],
        "answer": ["C"],
        "rationale": "<p>Choice C is correct. To convert from degrees to radians, multiply the degree measure by \\(\\frac{\\pi}{180^\\circ}\\):<br>\\((22 \\times 180^\\circ) \\times \\frac{\\pi}{180^\\circ} = 22\\pi\\).</p>"
    },
    {
        "id": "dec5-m2-15",
        "section": "Math",
        "domain": "Advanced Math",
        "skill": "Nonlinear equations in two variables",
        "difficulty": "Medium",
        "band": 5,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>In the \\(xy\\)-plane, at what point in the first quadrant do the graphs of \\(y = \\frac{5}{x}\\) and \\(y = 5x\\) intersect?</p>",
        "choices": [
            "\\((0, 0)\\)",
            "\\((5, 1)\\)",
            "\\((1, 1)\\)",
            "\\((1, 5)\\)"
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. Set the two expressions for \\(y\\) equal to each other:<br>\\(\\frac{5}{x} = 5x\\)<br>Multiply both sides by \\(x\\) (for \\(x > 0\\)):<br>\\(5 = 5x^2 \\implies x^2 = 1\\)<br>Since the point is in the first quadrant, \\(x = 1\\). Substituting \\(x = 1\\) into \\(y = 5x\\) gives \\(y = 5(1) = 5\\). Therefore, the intersection point is \\((1, 5)\\).</p>"
    },
    {
        "id": "dec5-m2-16",
        "section": "Math",
        "domain": "Problem-Solving and Data Analysis",
        "skill": "Ratios, rates, proportional relationships, and units",
        "difficulty": "Easy",
        "band": 3,
        "type": "spr",
        "stimulus": "",
        "stem": "<p>A school event coordinator needs at least 65 hot dog buns. The buns are sold only in packages containing 12 buns each. What is the minimum number of packages the coordinator must purchase to have at least 65 buns?</p>",
        "choices": [],
        "answer": ["6"],
        "rationale": "<p>The correct answer is 6. Dividing 65 by 12 yields \\(\\frac{65}{12} = 5.416\\dots\\). Since packages cannot be purchased in fractions, the coordinator must round up to the next whole number of packages, which is 6. Purchasing 6 packages provides \\(6 \\times 12 = 72\\) buns, which is \\(\\ge 65\\).</p>"
    },
    {
        "id": "dec5-m2-17",
        "section": "Math",
        "domain": "Advanced Math",
        "skill": "Nonlinear equations in one variable",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>What is the positive solution to the equation \\(x(x + 9) = 90\\)?</p>",
        "choices": [
            "5",
            "6",
            "9",
            "10"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. Expand and write in standard quadratic form:<br>\\(x^2 + 9x - 90 = 0\\)<br>Factor the quadratic expression:<br>\\((x + 15)(x - 6) = 0\\)<br>The roots are \\(x = -15\\) and \\(x = 6\\). The positive solution is 6.</p>"
    },
    {
        "id": "dec5-m2-18",
        "section": "Math",
        "domain": "Geometry and Trigonometry",
        "skill": "Lines, angles, and triangles",
        "difficulty": "Medium",
        "band": 4,
        "type": "spr",
        "stimulus": "",
        "stem": "<p>In triangle \\(JKL\\), the length of side \\(JK\\) is equal to the length of side \\(KL\\). If the measure of angle \\(J\\) is 47°, what is the measure, in degrees, of angle \\(K\\)?</p>",
        "choices": [],
        "answer": ["86"],
        "rationale": "<p>The correct answer is 86. Because side \\(JK = KL\\), triangle \\(JKL\\) is isosceles with base \\(JL\\). Therefore, the base angles are equal: \\(m\\angle L = m\\angle J = 47^\\circ\\). The sum of angles in a triangle is 180°:<br>\\(m\\angle K = 180^\\circ - 47^\\circ - 47^\\circ = 180^\\circ - 94^\\circ = 86^\\circ\\).</p>"
    },
    {
        "id": "dec5-m2-19",
        "section": "Math",
        "domain": "Problem-Solving and Data Analysis",
        "skill": "Percentages",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>Which of the following expressions represents 1% of \\(31x\\)?</p>",
        "choices": [
            "\\(31x\\)",
            "\\(0.1(31x)\\)",
            "\\(100(31x)\\)",
            "\\(0.01(31x)\\)"
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. To calculate 1% of a quantity, multiply the quantity by the decimal equivalent of 1%, which is \\(\\frac{1}{100} = 0.01\\). Therefore, 1% of \\(31x\\) is \\(0.01(31x)\\).</p>"
    },
    {
        "id": "dec5-m2-20",
        "section": "Math",
        "domain": "Problem-Solving and Data Analysis",
        "skill": "Ratios, rates, proportional relationships, and units",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>An object travels at a constant speed of 30 feet per second. What is the total distance, in feet, the object travels in 3 seconds?</p>",
        "choices": [
            "60",
            "90",
            "120",
            "270"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. Distance is equal to speed multiplied by time: \\(\\text{Distance} = 30\\text{ ft/s} \\times 3\\text{ s} = 90\\) feet.</p>"
    },
    {
        "id": "dec5-m2-21",
        "section": "Math",
        "domain": "Problem-Solving and Data Analysis",
        "skill": "Two-variable data: models and scatterplots",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "<div class=\"table-container\"><table class=\"table\"><thead><tr><th>Beaver Weight (pounds)</th><th>Number of Offspring</th></tr></thead><tbody><tr><td>38</td><td>3</td></tr><tr><td>42</td><td>4</td></tr><tr><td>46</td><td>5</td></tr><tr><td>50</td><td>6</td></tr><tr><td>55</td><td>7</td></tr></tbody></table></div>",
        "stem": "<p>A wildlife biologist studied the relationship between the body weight of mature female beavers and the number of offspring born in a litter. Based on the data in the table, how many offspring were born to the female beaver weighing 50 pounds?</p>",
        "choices": [
            "2",
            "4",
            "6",
            "8"
        ],
        "answer": ["C"],
        "rationale": "<p>Choice C is correct. Locating the row with Beaver Weight equal to 50 pounds in the table, the corresponding number of offspring is 6.</p>"
    },
    {
        "id": "dec5-m2-22",
        "section": "Math",
        "domain": "Geometry and Trigonometry",
        "skill": "Area and volume",
        "difficulty": "Hard",
        "band": 7,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>A solid trirectangular tetrahedron has three mutually perpendicular edges meeting at a common vertex, with lengths 10 inches, 14 inches, and 21 inches. The volume of a trirectangular tetrahedron is given by \\(V = \\frac{1}{6}abc\\), where \\(a, b,\\) and \\(c\\) are the lengths of the mutually perpendicular edges. Given that 1 US liquid pint is approximately 28.875 cubic inches, what is the approximate volume of the tetrahedron, in pints?</p>",
        "choices": [
            "14.2",
            "17.0",
            "21.5",
            "34.0"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. Calculate the volume in cubic inches:<br>\\(V = \\frac{1}{6} \\times 10 \\times 14 \\times 21 = \\frac{2,940}{6} = 490\\) cubic inches.<br>Convert cubic inches to pints using the conversion factor \\(1\\text{ pint} = 28.875\\text{ in}^3\\):<br>\\(\\frac{490}{28.875} \\approx 16.9696 \\approx 17.0\\) pints.</p>"
    }
]

if __name__ == "__main__":
    print(f"Loaded {len(m2_questions)} Math Module 2 questions.")
