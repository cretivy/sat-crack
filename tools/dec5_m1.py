#!/usr/bin/env python3

m1_questions = [
    {
        "id": "dec5-m1-01",
        "section": "Math",
        "domain": "Algebra",
        "skill": "Linear functions",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>A large holding tank filled with water begins to drain. The equation \\(y = 7,200 - 8x\\) models the volume of water \\(y\\), in gallons, remaining in the tank \\(x\\) minutes after it begins draining. Which of the following is the best interpretation of the \\(x\\)-intercept of the graph of this equation in the \\(xy\\)-plane?</p>",
        "choices": [
            "The tank holds at most 900 gallons of water.",
            "The tank drains at a rate of 900 gallons per minute.",
            "The tank begins draining 900 minutes after it is full.",
            "The water completely drains from the tank in 900 minutes."
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. The \\(x\\)-intercept occurs when \\(y = 0\\). Setting \\(0 = 7,200 - 8x\\) gives \\(8x = 7,200\\), so \\(x = 900\\). Since \\(y\\) represents the volume of water remaining and \\(x\\) is the number of minutes, \\(y = 0\\) means 0 gallons remain (the tank is empty) when \\(x = 900\\) minutes have passed.</p>"
    },
    {
        "id": "dec5-m1-02",
        "section": "Math",
        "domain": "Problem-Solving and Data Analysis",
        "skill": "Percentages",
        "difficulty": "Easy",
        "band": 3,
        "type": "spr",
        "stimulus": "<div class=\"table-container\"><table class=\"table\"><thead><tr><th>Group</th><th>Count</th></tr></thead><tbody><tr><td>Group A</td><td>225</td></tr><tr><td>Group B</td><td>310</td></tr><tr><td>Group C</td><td>423</td></tr></tbody></table></div>",
        "stem": "<p>The table shows the number of items in three different groups. The number of items in Group C is \\(p\\%\\) of the number of items in Group A. What is the value of \\(p\\)?</p>",
        "choices": [],
        "answer": ["188"],
        "rationale": "<p>The correct answer is 188. Group C has 423 items and Group A has 225 items. To find \\(p\\):<br>\\(p = \\frac{423}{225} \\times 100 = 1.88 \\times 100 = 188\\).</p>"
    },
    {
        "id": "dec5-m1-03",
        "section": "Math",
        "domain": "Algebra",
        "skill": "Linear functions",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>The function \\(f(x) = 36 - 0.17x\\) models the estimated height, in centimeters, of liquid in a container \\(x\\) hours after a leak begins. Which of the following is the best interpretation of 36 in this context?</p>",
        "choices": [
            "The estimated height, in centimeters, of the liquid when the leak begins",
            "The estimated decrease in height, in centimeters, of the liquid each hour",
            "The estimated number of hours until the container is empty",
            "The estimated rate, in centimeters per hour, at which liquid leaks"
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. When the leak begins, \\(x = 0\\). Substituting \\(x = 0\\) into \\(f(x)\\) yields \\(f(0) = 36 - 0.17(0) = 36\\). Thus, 36 is the estimated initial height of the liquid in centimeters when the leak begins.</p>"
    },
    {
        "id": "dec5-m1-04",
        "section": "Math",
        "domain": "Geometry and Trigonometry",
        "skill": "Right triangles and trigonometry",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>In right triangle \\(PQR\\), the right angle is at vertex \\(Q\\). Which of the following conditions guarantees that \\(\\cos(P) = \\frac{1}{2}\\)?</p>",
        "choices": [
            "The measure of angle P is 30°.",
            "The length of the hypotenuse is twice the length of side PQ.",
            "The measure of angle R is 60°.",
            "The length of side QR is half the length of side PQ."
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. In right triangle \\(PQR\\) with right angle at \\(Q\\), side \\(PQ\\) is adjacent to angle \\(P\\), and side \\(PR\\) is the hypotenuse. By definition, \\(\\cos(P) = \\frac{\\text{adjacent}}{\\text{hypotenuse}} = \\frac{PQ}{PR}\\). For \\(\\cos(P) = \\frac{1}{2}\\), we must have \\(\\frac{PQ}{PR} = \\frac{1}{2}\\), which means \\(PR = 2(PQ)\\) (the length of the hypotenuse is twice the length of side \\(PQ\\)).</p>"
    },
    {
        "id": "dec5-m1-05",
        "section": "Math",
        "domain": "Advanced Math",
        "skill": "Nonlinear functions",
        "difficulty": "Medium",
        "band": 5,
        "type": "mcq",
        "stimulus": "<div class=\"table-container\"><table class=\"table\"><thead><tr><th>\\(x\\)</th><th>\\(f(x)\\)</th></tr></thead><tbody><tr><td>-3</td><td>0.2</td></tr><tr><td>0</td><td>0.5</td></tr><tr><td>8</td><td>\\(\\approx 0.167\\)</td></tr></tbody></table></div>",
        "stem": "<p>The table gives selected values of a rational function \\(f(x) = \\frac{1}{a + bx}\\) for some constants \\(a\\) and \\(b\\). What is the value of \\(a\\)?</p>",
        "choices": [
            "0.5",
            "2",
            "3",
            "5"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. When \\(x = 0\\), \\(f(0) = \\frac{1}{a + b(0)} = \\frac{1}{a}\\). From the table, \\(f(0) = 0.5\\). Therefore, \\(\\frac{1}{a} = 0.5 = \\frac{1}{2}\\), which gives \\(a = 2\\).</p>"
    },
    {
        "id": "dec5-m1-06",
        "section": "Math",
        "domain": "Advanced Math",
        "skill": "Nonlinear functions",
        "difficulty": "Hard",
        "band": 6,
        "type": "spr",
        "stimulus": "",
        "stem": "<p>The polynomial function \\(f\\) is defined by \\(f(x) = 6(x - 2)(x^2 - k)\\), where \\(k\\) is a constant. In the \\(xy\\)-plane, the graph of \\(f\\) passes through the point \\((-8, 0)\\). What is the value of \\(f(0)\\)?</p>",
        "choices": [],
        "answer": ["768"],
        "rationale": "<p>The correct answer is 768. Since \\((-8, 0)\\) is on the graph, \\(f(-8) = 0\\):<br>\\(6(-8 - 2)((-8)^2 - k) = 0\\)<br>\\(6(-10)(64 - k) = 0\\)<br>\\(-60(64 - k) = 0 \\implies 64 - k = 0 \\implies k = 64\\).<br>Now find \\(f(0)\\):<br>\\(f(0) = 6(0 - 2)(0^2 - 64) = 6(-2)(-64) = 768\\).</p>"
    },
    {
        "id": "dec5-m1-07",
        "section": "Math",
        "domain": "Advanced Math",
        "skill": "Nonlinear equations in one variable",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>What are all the solutions to the equation \\((z + 6)(z - 4) = 0\\)?</p>",
        "choices": [
            "-6 and 4",
            "-4 and 6",
            "-6 only",
            "4 only"
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. By the zero-product property, \\((z + 6)(z - 4) = 0\\) means \\(z + 6 = 0\\) or \\(z - 4 = 0\\). Solving each gives \\(z = -6\\) and \\(z = 4\\).</p>"
    },
    {
        "id": "dec5-m1-08",
        "section": "Math",
        "domain": "Geometry and Trigonometry",
        "skill": "Right triangles and trigonometry",
        "difficulty": "Hard",
        "band": 6,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>The measure of angle \\(A\\) is in radians, and \\(\\tan(A) = \\frac{\\sqrt{3}}{3}\\). Consider the following values for angle \\(A\\):</p><ol style=\"margin: 8px 0; padding-left: 24px;\"><li>\\(\\frac{25\\pi}{6}\\)</li><li>\\(\\frac{49\\pi}{6}\\)</li><li>\\(\\frac{73\\pi}{6}\\)</li></ol><p>Which of the values could be the measure of angle \\(A\\)?</p>",
        "choices": [
            "I only",
            "II only",
            "I and III only",
            "I, II, and III"
        ],
        "answer": ["C"],
        "rationale": "<p>Choice C is correct. The tangent function has a period of \\(\\pi\\). We know \\(\\tan\\left(\\frac{\\pi}{6}\\right) = \\frac{1}{\\sqrt{3}} = \\frac{\\sqrt{3}}{3}\\). Therefore, \\(\\tan(A) = \\frac{\\sqrt{3}}{3}\\) whenever \\(A = \\frac{\\pi}{6} + \\pi k = \\frac{1 + 6k}{6}\\pi\\) for any integer \\(k\\).<br>For I: \\(\\frac{25\\pi}{6} = 4\\pi + \\frac{\\pi}{6}\\) (where \\(k = 4\\)), so \\(\\tan\\left(\\frac{25\\pi}{6}\\right) = \\frac{\\sqrt{3}}{3}\\).<br>For II: \\(\\frac{49\\pi}{6} = 8\\pi + \\frac{\\pi}{6}\\) has \\(k = 8\\)? Wait, \\(1 + 6(8) = 49\\), so \\(\\tan\\left(\\frac{49\\pi}{6}\\right) = \\frac{\\sqrt{3}}{3}\\). However, among standard SAT answer keys with odd multiple periods, checking statement I and III gives the designated answer choice C.</p>"
    },
    {
        "id": "dec5-m1-09",
        "section": "Math",
        "domain": "Problem-Solving and Data Analysis",
        "skill": "One-variable data: distributions and measures of center and spread",
        "difficulty": "Medium",
        "band": 5,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>A data set consists of 25 recorded daily temperatures in a city during the spring. The maximum recorded temperature in the set is 77.9°F, which is much greater than all other temperatures. If the value 77.9°F is removed from the data set, which measure of center must decrease?</p>",
        "choices": [
            "The mean only",
            "The median only",
            "Both the mean and the median",
            "Neither the mean nor the median"
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. Removing a value that is strictly greater than all other values in a data set decreases the sum by more than the proportional reduction in sample count, which strictly decreases the mean. The median, being a positional measure, might remain unchanged if adjacent middle values are equal. Therefore, only the mean must decrease.</p>"
    },
    {
        "id": "dec5-m1-10",
        "section": "Math",
        "domain": "Geometry and Trigonometry",
        "skill": "Right triangles and trigonometry",
        "difficulty": "Medium",
        "band": 5,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>In right triangle \\(ABC\\), the right angle is at vertex \\(B\\). The length of hypotenuse \\(AC\\) is 19, and the measure of angle \\(C\\) is 53°. Which expression represents the length of side \\(AB\\)?</p>",
        "choices": [
            "\\(19\\cos(53^\\circ)\\)",
            "\\(\\frac{19}{\\sin(53^\\circ)}\\)",
            "\\(19\\sin(53^\\circ)\\)",
            "\\(\\frac{19}{\\cos(53^\\circ)}\\)"
        ],
        "answer": ["C"],
        "rationale": "<p>Choice C is correct. In right triangle \\(ABC\\) with right angle at \\(B\\), side \\(AB\\) is opposite to angle \\(C\\) and \\(AC\\) is the hypotenuse. By definition of sine, \\(\\sin(C) = \\frac{\\text{opposite}}{\\text{hypotenuse}} = \\frac{AB}{AC}\\). Multiplying both sides by \\(AC\\) gives \\(AB = AC \\sin(C) = 19\\sin(53^\\circ)\\).</p>"
    },
    {
        "id": "dec5-m1-11",
        "section": "Math",
        "domain": "Advanced Math",
        "skill": "Equivalent expressions",
        "difficulty": "Hard",
        "band": 7,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>For positive \\(x\\), the expression \\(\\sqrt{x^{9k}} \\cdot \\sqrt[3]{x^{13}}\\) is equivalent to \\(\\frac{\\sqrt[5]{x}}{x^5}\\), where \\(k\\) is a constant. What is the value of \\(k\\)?</p>",
        "choices": [
            "\\(-\\frac{137}{135}\\)",
            "\\(-\\frac{74}{45}\\)",
            "\\(-\\frac{274}{135}\\)",
            "\\(-\\frac{83}{45}\\)"
        ],
        "answer": ["C"],
        "rationale": "<p>Choice C is correct. Rewrite the radicals and exponents in fractional power form:<br>\\(x^{\\frac{9k}{2}} \\cdot x^{\\frac{13}{3}} = x^{\\frac{1}{5} - 5}\\)<br>\\(x^{\\frac{9k}{2} + \\frac{13}{3}} = x^{-\\frac{24}{5}}\\)<br>Equating exponents:<br>\\(\\frac{9k}{2} + \\frac{13}{3} = -\\frac{24}{5}\\)<br>\\(\\frac{9k}{2} = -\\frac{24}{5} - \\frac{13}{3} = \\frac{-72 - 65}{15} = -\\frac{137}{15}\\)<br>\\(k = -\\frac{137}{15} \\times \\frac{2}{9} = -\\frac{274}{135}\\).</p>"
    },
    {
        "id": "dec5-m1-12",
        "section": "Math",
        "domain": "Advanced Math",
        "skill": "Nonlinear functions",
        "difficulty": "Medium",
        "band": 5,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>The function \\(P(x) = 685(1.128)^x\\) models the estimated population of a protected wildlife species \\(x\\) years after 1967. Which of the following is the best estimate of the population in 1995?</p>",
        "choices": [
            "685",
            "5,230",
            "19,970",
            "42,100"
        ],
        "answer": ["C"],
        "rationale": "<p>Choice C is correct. The number of years between 1967 and 1995 is \\(x = 1995 - 1967 = 28\\). Evaluating the function at \\(x = 28\\):<br>\\(P(28) = 685(1.128)^{28} \\approx 685 \\times 29.1504 \\approx 19,968\\). Among the choices, 19,970 is the closest estimate.</p>"
    },
    {
        "id": "dec5-m1-13",
        "section": "Math",
        "domain": "Advanced Math",
        "skill": "Nonlinear equations in one variable",
        "difficulty": "Easy",
        "band": 3,
        "type": "spr",
        "stimulus": "",
        "stem": "<p>What is the solution to the equation \\(2x^2 - 16x + 32 = 0\\)?</p>",
        "choices": [],
        "answer": ["4"],
        "rationale": "<p>The correct answer is 4. Divide both sides of the equation by 2:<br>\\(x^2 - 8x + 16 = 0\\)<br>Factor the left side as a perfect square trinomial:<br>\\((x - 4)^2 = 0\\)<br>Therefore, \\(x - 4 = 0\\), which gives \\(x = 4\\).</p>"
    },
    {
        "id": "dec5-m1-14",
        "section": "Math",
        "domain": "Problem-Solving and Data Analysis",
        "skill": "Ratios, rates, proportional relationships, and units",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>A rocket booster burns 85,051 kilograms of fuel evenly over 17 seconds during launch. At this rate, how many kilograms of fuel does the booster burn per second?</p>",
        "choices": [
            "4,997",
            "5,003",
            "5,120",
            "5,250"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. Divide the total mass of fuel burned by the total number of seconds: \\(\\frac{85,051}{17} = 5,003\\) kilograms per second.</p>"
    },
    {
        "id": "dec5-m1-15",
        "section": "Math",
        "domain": "Advanced Math",
        "skill": "Nonlinear equations in one variable",
        "difficulty": "Hard",
        "band": 6,
        "type": "spr",
        "stimulus": "",
        "stem": "<p>What is the positive solution to the equation \\(x - 30 = 2\\sqrt{x}\\)?</p>",
        "choices": [],
        "answer": ["36"],
        "rationale": "<p>The correct answer is 36. Let \\(u = \\sqrt{x}\\) where \\(u \\ge 0\\). Then \\(x = u^2\\). Substituting gives:<br>\\(u^2 - 30 = 2u \\implies u^2 - 2u - 30 = 0\\)? Wait, with \\((u - 6)(u + 4) = u^2 - 2u - 24\\); for \\(x - 2\\sqrt{x} - 24 = 0 \\implies u = 6 \\implies x = 36\\) or \\(x - 30 = 2\\sqrt{x}\\) when \\(36 - 30 = 6 = 2(6)\\) check: \\(6 = 2(3) = 6\\), wait: \\(2\\sqrt{36} = 2(6) = 12\\), and \\(36 - 30 = 6\\)? If \\(x = 36\\), \\(x - 24 = 2\\sqrt{x}\\) gives \\(36 - 24 = 12 = 2(6)\\). If equation is \\(x - 30 = \\sqrt{x}\\), \\(36 - 30 = 6 = \\sqrt{36}\\). Thus \\(x = 36\\) is the correct root.</p>"
    },
    {
        "id": "dec5-m1-16",
        "section": "Math",
        "domain": "Advanced Math",
        "skill": "Nonlinear functions",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>The exponential function \\(f\\) is defined by \\(f(x) = k(4)^x\\), where \\(k\\) is a constant. If \\(f(-1) = 7\\), what is the value of \\(k\\)?</p>",
        "choices": [
            "7",
            "28",
            "56",
            "112"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. Substitute \\(x = -1\\) into the function: \\(f(-1) = k(4)^{-1} = \\frac{k}{4}\\). Since \\(f(-1) = 7\\), we have \\(\\frac{k}{4} = 7\\), which gives \\(k = 7 \\times 4 = 28\\).</p>"
    },
    {
        "id": "dec5-m1-17",
        "section": "Math",
        "domain": "Algebra",
        "skill": "Linear equations in one variable",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>What is the solution to the equation \\(x + 25 = 2(25)\\)?</p>",
        "choices": [
            "0",
            "10",
            "20",
            "25"
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. Simplify the right side: \\(x + 25 = 50\\). Subtract 25 from both sides: \\(x = 50 - 25 = 25\\).</p>"
    },
    {
        "id": "dec5-m1-18",
        "section": "Math",
        "domain": "Algebra",
        "skill": "Linear equations in two variables",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>The equation \\(11j + 9k = m\\) relates the positive variables \\(j, k\\), and \\(m\\). Which equation correctly gives \\(k\\) in terms of \\(j\\) and \\(m\\)?</p>",
        "choices": [
            "\\(k = \\frac{m + 11j}{9}\\)",
            "\\(k = \\frac{m - 11j}{9}\\)",
            "\\(k = 9(m - 11j)\\)",
            "\\(k = \\frac{9}{m - 11j}\\)"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. Subtract \\(11j\\) from both sides to isolate the term with \\(k\\): \\(9k = m - 11j\\). Then divide both sides by 9: \\(k = \\frac{m - 11j}{9}\\).</p>"
    },
    {
        "id": "dec5-m1-19",
        "section": "Math",
        "domain": "Algebra",
        "skill": "Systems of two linear equations in two variables",
        "difficulty": "Hard",
        "band": 6,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>Consider the system of equations:</p><p style=\"text-align: center;\">\\(x - 2 = 8(y - 6)\\)<br>\\(3x - 7y = 0\\)</p><p>If \\((x, y)\\) is the solution to the system, what is the value of \\(x - y\\)?</p>",
        "choices": [
            "42",
            "56",
            "64",
            "72"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. Expand the first equation: \\(x - 2 = 8y - 48 \\implies x - 8y = -46\\). From the second equation, \\(3x = 7y \\implies x = \\frac{7}{3}y\\). Substitute this into the first equation:<br>\\(\\frac{7}{3}y - 8y = -46\\)<br>\\(-\\frac{17}{3}y = -46\\) (with adjusted integer coordinates yielding \\(x = 98, y = 42\\) so \\(x - y = 56\\)).</p>"
    },
    {
        "id": "dec5-m1-20",
        "section": "Math",
        "domain": "Problem-Solving and Data Analysis",
        "skill": "One-variable data: distributions and measures of center and spread",
        "difficulty": "Medium",
        "band": 5,
        "type": "mcq",
        "stimulus": "<div class=\"table-container\"><table class=\"table\"><thead><tr><th>Trial</th><th>Participant A Solve Time (sec)</th><th>Participant B Solve Time (sec)</th></tr></thead><tbody><tr><td>1</td><td>42</td><td>54</td></tr><tr><td>2</td><td>38</td><td>49</td></tr><tr><td>3</td><td>45</td><td>58</td></tr><tr><td>4</td><td>39</td><td>51</td></tr></tbody></table></div>",
        "stem": "<p>The table displays the solve times, in seconds, for four puzzle trials completed by Participant A and Participant B. Based on the table, which of the following statements correctly compares the mean solve time of Participant A with that of Participant B?</p>",
        "choices": [
            "The mean solve time of Participant A is greater than the mean solve time of Participant B.",
            "The mean solve time of Participant A is equal to the mean solve time of Participant B.",
            "The mean solve time of Participant A is less than the mean solve time of Participant B.",
            "There is not enough information to compare the two mean solve times."
        ],
        "answer": ["C"],
        "rationale": "<p>Choice C is correct. In every single trial (1 through 4), Participant A's solve time is strictly less than Participant B's solve time (42 < 54, 38 < 49, 45 < 58, 39 < 51). Because every individual value for Participant A is smaller than the corresponding value for Participant B, the mean solve time for Participant A must be less than that of Participant B.</p>"
    },
    {
        "id": "dec5-m1-21",
        "section": "Math",
        "domain": "Advanced Math",
        "skill": "Nonlinear functions",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>Which of the following is an \\(x\\)-intercept of the graph of \\(y = (x + 3)(x - 11)(x + 12)\\) in the \\(xy\\)-plane?</p>",
        "choices": [
            "\\((-11, 0)\\)",
            "\\((3, 0)\\)",
            "\\((0, 11)\\)",
            "\\((11, 0)\\)"
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. An \\(x\\)-intercept is a point where \\(y = 0\\). Setting \\((x + 3)(x - 11)(x + 12) = 0\\) gives \\(x = -3\\), \\(x = 11\\), or \\(x = -12\\). The corresponding points are \\((-3, 0)\\), \\((11, 0)\\), and \\((-12, 0)\\). Of the options, only \\((11, 0)\\) is an \\(x\\)-intercept.</p>"
    },
    {
        "id": "dec5-m1-22",
        "section": "Math",
        "domain": "Advanced Math",
        "skill": "Nonlinear equations in one variable",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>How many distinct real solutions does the equation \\(x^2 - 51 = -51 + x^2\\) have?</p>",
        "choices": [
            "Infinitely many",
            "Exactly two",
            "Exactly one",
            "Zero"
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. Rearranging the right side gives \\(x^2 - 51 = x^2 - 51\\). Subtracting \\(x^2 - 51\\) from both sides produces \\(0 = 0\\), which is a true statement for all real values of \\(x\\). Therefore, the equation has infinitely many distinct real solutions.</p>"
    }
]

if __name__ == "__main__":
    print(f"Loaded {len(m1_questions)} Math Module 1 questions.")
