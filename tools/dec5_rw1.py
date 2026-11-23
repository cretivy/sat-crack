#!/usr/bin/env python3
import json, os, time

rw1_questions = [
    {
        "id": "dec5-rw1-01",
        "section": "Reading & Writing",
        "domain": "Craft and Structure",
        "skill": "Words in Context",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "<p>The following text is adapted from Kenneth Grahame's 1908 novel <i>The Wind in the Willows</i>. The Mole is dazed after briefly meeting a stranger while traveling with a friend.</p><p>The Mole stood still a moment, held in thought. As one wakened suddenly from a beautiful dream, who struggles to recall it, and can re-capture nothing but a dim sense of the beauty of it, the beauty! Till that, too, fades away in its turn.</p>",
        "stem": "<p>As used in the text, what does the word \"recall\" most nearly mean?</p>",
        "choices": [
            "Remember",
            "Overlook",
            "Activate",
            "Deny"
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. In this context, \"recall\" means to remember or bring a thought or memory back into one's mind (struggling to remember the beautiful dream).</p>"
    },
    {
        "id": "dec5-rw1-02",
        "section": "Reading & Writing",
        "domain": "Craft and Structure",
        "skill": "Words in Context",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "<p>The following text is from Mark Twain's 1876 novel <i>The Adventures of Tom Sawyer</i>. Tom, a child, has been told by his aunt to paint their house's fence.</p><p>Tom appeared on the sidewalk with a bucket of whitewash and a long-handled brush. He surveyed the fence, and all gladness left him and a deep melancholy settled down upon his spirit. Thirty yards of board fence nine feet high.</p>",
        "stem": "<p>As used in the text, what does the word \"surveyed\" most nearly mean?</p>",
        "choices": [
            "Guaranteed",
            "Organized",
            "Modified",
            "Examined"
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. Tom looked at and inspected the fence carefully, meaning he \"examined\" or inspected its size.</p>"
    },
    {
        "id": "dec5-rw1-03",
        "section": "Reading & Writing",
        "domain": "Craft and Structure",
        "skill": "Words in Context",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "<p>The extensive use of the costly pigment ultramarine in the paintings of Johannes Vermeer—creator of masterpieces such as <i>A Lady Writing a Letter</i> (ca. 1665)—was likely ________ as much by the pigment's chemical durability as by its exclusiveness and vivid blue hue: relative to indigo and other blue pigments employed by Vermeer and his contemporaries, ultramarine is less susceptible to degradation.</p>",
        "stem": "<p>Which choice completes the text with the most logical and precise word or phrase?</p>",
        "choices": [
            "expedited",
            "preempted",
            "constrained",
            "motivated"
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. The text explains the reasons why Vermeer chose to use ultramarine: its chemical durability, exclusiveness, and vivid hue prompted or \"motivated\" his decision.</p>"
    },
    {
        "id": "dec5-rw1-04",
        "section": "Reading & Writing",
        "domain": "Craft and Structure",
        "skill": "Text Structure and Purpose",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "<p>With its mournful subject matter and haunting tune, \"Silver Dagger\" is one of the most celebrated folk ballads of the southern Appalachian Mountains. Dolly Parton, who was born and raised in the region, was deeply influenced by these traditional ballads, as can be heard in the songs she wrote in the first decade of her career. <u>\"My Blue Tears,\" a song from her 1971 album <i>Coat of Many Colors</i>, echoes Appalachian ballads both in theme and word choice.</u></p>",
        "stem": "<p>Which choice best describes the function of the underlined sentence?</p>",
        "choices": [
            "It cites an album by Dolly as one of her most commercially successful works.",
            "It expresses disappointment in a song that Dolly wrote early in her career.",
            "It identifies a song by Dolly that was influenced by Appalachian music.",
            "It lists several Appalachian folk ballads that Dolly recorded early in her career."
        ],
        "answer": ["C"],
        "rationale": "<p>Choice C is correct. The underlined sentence provides a specific example (\"My Blue Tears\") of a song Dolly Parton wrote that reflects the influence of traditional Appalachian ballads discussed in the preceding sentence.</p>"
    },
    {
        "id": "dec5-rw1-05",
        "section": "Reading & Writing",
        "domain": "Information and Ideas",
        "skill": "Inferences",
        "difficulty": "Hard",
        "band": 6,
        "type": "mcq",
        "stimulus": "<p>Pollination syndromes are suites of floral traits that have independently evolved as a result of selection pressure exerted by pollinators; psychophilous (butterfly-pollinated) flowers, for example, frequently exhibit yellow, red, or orange coloring. In a review of previous studies covering 417 plant species, Victor Rosas-Guerrero et al. concluded that the syndromes reliably predict angiosperms' most effective pollinators. However, in a response paper, Jeff Ollerton et al. note that Rosas-Guerrero et al. may have inadvertently ignored inconsistencies in how authors of previous studies evaluated floral traits.</p>",
        "stem": "<p>What does the text most strongly suggest about the study conducted by Rosas-Guerrero et al.?</p>",
        "choices": [
            "A limitation in the methodology used by the researchers may entail that the study's conclusion is not well supported.",
            "The approach selected by the researchers enabled them to sort through and remove obviously incomplete or inconsistent data before conducting their analysis.",
            "Because the study contained data on a limited number of plant species, its conclusion is accurate for those species but cannot be applied to species not in the study.",
            "Due to the difficulty of gathering representative research on angiosperms, the study may have included previous research with a focus too heterogeneous to be comparable."
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. Ollerton et al. point out that Rosas-Guerrero et al. ignored inconsistencies in how prior researchers evaluated floral traits, suggesting a flaw in their methodology that undermines their broad conclusion.</p>"
    },
    {
        "id": "dec5-rw1-06",
        "section": "Reading & Writing",
        "domain": "Information and Ideas",
        "skill": "Central Ideas and Details",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "<p>Book lovers are often eager to watch movie versions of the books they admire. When Dr. Seuss's popular children's book <i>How the Grinch Stole Christmas</i> was turned into a movie in 2000, for example, fans of the book flocked to theaters to see the movie. Curious to know whether screen adaptations also inspire people to read the original books, Klaudia H.Y. Lee interviewed more than three thousand students. She found that many of the students indicated that they were more motivated to seek out and read certain books after having watched movies based on them.</p>",
        "stem": "<p>Which choice best states the main topic of the text?</p>",
        "choices": [
            "Books that have been adapted into movies",
            "Students hoping to become filmmakers",
            "Dr. Seuss's career as a writer",
            "Movies about people working in bookstores"
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. The text focuses on film adaptations of books and how watching movies based on books influences people to read the original works.</p>"
    },
    {
        "id": "dec5-rw1-07",
        "section": "Reading & Writing",
        "domain": "Information and Ideas",
        "skill": "Inferences",
        "difficulty": "Hard",
        "band": 5,
        "type": "mcq",
        "stimulus": "<p>Zooarchaeologist Ophélie Lebrasseur and her team examined a fox skeleton discovered in 1991 at an archaeological site alongside artifacts of human habitation (like spear points) in central Argentina. Lebrasseur et al. determined that the fox was <i>Dusicyon avus</i>, an extinct species resembling a jackal, and radiocarbon dating placed the fox at the site at the same time as human inhabitants. (Indeed, the inhabitants may have deliberately buried the fox.) In addition, while wild foxes have a diet entirely made of meat, isotopic signatures of the skeleton's teeth indicated that the fox's diet, like that of the humans, was partly composed of plant material. Lebrasseur et al. therefore concluded that ________</p>",
        "stem": "<p>Which choice most logically completes the text?</p>",
        "choices": [
            "the fox had a diet more similar to that of jackals than to that of wild foxes.",
            "the humans who were alive at the same time as the fox hunted using the spears whose points were also found at the site.",
            "the humans who were alive at the same time as the fox most likely ate more meat than the fox did.",
            "the fox may have been a companion animal of the humans who inhabited the site at the same time."
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. The deliberate burial, shared residence, and diet of human plant material strongly indicate that the fox was kept as a companion animal (pet) by the human inhabitants.</p>"
    },
    {
        "id": "dec5-rw1-08",
        "section": "Reading & Writing",
        "domain": "Information and Ideas",
        "skill": "Central Ideas and Details",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "<p>Online surveys are a common tool researchers use to collect information. These surveys are usually designed for use on personal computers (PCs), but more people are using smartphones to complete them than they are PCs. This shift in device usage may change how participants interact with online surveys. When researchers Jean Philippe Décieux and Philipp E. Sischka investigated, they found that PC users were more likely to multitask while taking surveys than smartphone users were, but PC users were also more likely to complete the surveys.</p>",
        "stem": "<p>Which choice best states the main idea of the text?</p>",
        "choices": [
            "A study shows that the type of device people use to complete online surveys affects how they interact with these surveys.",
            "Researchers are investigating why survey completion rates are higher on PCs than they are on smartphones, despite increased multitasking on PCs.",
            "People are choosing to take online surveys on smartphones more often than they are on PCs because smartphones are convenient.",
            "Researchers prefer online surveys to other ways of collecting information because they think online survey results are more reliable."
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. The passage discusses how the shift in device (PC vs. smartphone) changes participant behavior (multitasking vs. completion rate).</p>"
    },
    {
        "id": "dec5-rw1-09",
        "section": "Reading & Writing",
        "domain": "Information and Ideas",
        "skill": "Central Ideas and Details",
        "difficulty": "Hard",
        "band": 6,
        "type": "mcq",
        "stimulus": "<p>The following text is adapted from Daniel Defoe's 1704 nonfiction book <i>The Storm</i>.</p><p>If I judge right, 'tis the duty of an historian to set everything in its own light, and to convey matter of fact upon its legitimate authority, and no other: I mean thus, (for I would be as explicit as I can) that where a story is vouched to him with sufficient authority, he ought to give the world the special testimonial of its proper voucher, or else he is not just to the story: and where it comes without such sufficient authority, he ought to say so; otherwise he is not just to himself.</p>",
        "stem": "<p>Which choice best states the main idea of the text?</p>",
        "choices": [
            "The only figures that a historian should quote are those who are widely viewed as credible.",
            "Because no memories can be trusted, all historians are forced to admit that some records of events may be, in part, false.",
            "It is difficult for historians to be completely accurate, and eventually they will feel remorse for some of their work.",
            "Historians should clearly indicate the extent to which each of their sources is trustworthy."
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. Defoe argues that a historian must state whether a source has sufficient authority and explicitly acknowledge when a story lacks such authority.</p>"
    },
    {
        "id": "dec5-rw1-10",
        "section": "Reading & Writing",
        "domain": "Information and Ideas",
        "skill": "Central Ideas and Details",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "<p>Tanya Tagaq is a writer and musician and a member of the Inuit community of Cambridge Bay in northern Canada. Critics and fellow writers have praised her work for combining traditional Inuit stories with popular genres of literature, such as fantasy fiction. But Tagaq is not the only Indigenous writer to blend traditional stories with popular literature. In the 2020 novel <i>The Only Good Indians</i>, Stephen Graham Jones successfully blended the oral storytelling tradition of his tribe, the Blackfeet Nation, with horror fiction.</p>",
        "stem": "<p>Which choice best states the main idea of the text?</p>",
        "choices": [
            "Recent Indigenous fiction writers are mixing traditional stories with popular literary genres.",
            "Several famous Indigenous writers increased their book sales when they began incorporating traditional stories.",
            "Non-Indigenous authors should consider the expectations of Indigenous readers.",
            "The success of Tanya Tagaq has influenced non-Indigenous authors who write in popular literary genres."
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. The text cites Tanya Tagaq and Stephen Graham Jones as examples of Indigenous authors who combine traditional tribal stories with modern genres like fantasy and horror.</p>"
    },
    {
        "id": "dec5-rw1-11",
        "section": "Reading & Writing",
        "domain": "Information and Ideas",
        "skill": "Command of Evidence",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "<p><b>Minimum and Maximum Depths of Stony Coral Species in Caribbean and Indo-Pacific Waters</b></p><table class=\"data\"><thead><tr><th>Species</th><th>Location</th><th>Minimum depth (meters)</th><th>Maximum depth (meters)</th></tr></thead><tbody><tr><td><i>Agaricia grahamae</i></td><td>Caribbean</td><td>20</td><td>115</td></tr><tr><td><i>Acropora bushyensis</i></td><td>Indo-Pacific</td><td>0</td><td>5</td></tr><tr><td><i>Mussa angulosa</i></td><td>Caribbean</td><td>5</td><td>30</td></tr><tr><td><i>Indophyllia macassarensis</i></td><td>Indo-Pacific</td><td>20</td><td>25</td></tr></tbody></table><p>A marine biologist is researching four stony coral species in Caribbean and Indo-Pacific waters, focusing on sightings of these species in the shallow zone (less than 30 meters below the surface) and the mesophotic zone (30 to 150 meters below the surface). Consulting the table, she notes that the smallest maximum depth is located in ________</p>",
        "stem": "<p>Which choice most effectively uses data from the table to complete the statement?</p>",
        "choices": [
            "Caribbean waters in the shallow zone.",
            "Indo-Pacific waters in the mesophotic zone.",
            "Caribbean waters in the mesophotic zone.",
            "Indo-Pacific waters in the shallow zone."
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. Looking at the table, the smallest maximum depth is 5 meters for <i>Acropora bushyensis</i>, located in Indo-Pacific waters in the shallow zone (&lt; 30 meters).</p>"
    },
    {
        "id": "dec5-rw1-12",
        "section": "Reading & Writing",
        "domain": "Information and Ideas",
        "skill": "Command of Evidence",
        "difficulty": "Hard",
        "band": 5,
        "type": "mcq",
        "stimulus": "<p>To measure whether countries in free trade agreements (FTAs)—agreements among nations to reduce tariffs, duties, and other trade barriers—experience changes in total agricultural exports, economist Kayode Ajewole and colleagues calculated average export growth rates for several countries over the five years before and the five years after entering an FTA with the United States. In the study, Guatemala's growth rate was 14% Pre-FTA and 20.1% Post-FTA; Jordan's was -6% Pre-FTA and 38% Post-FTA; while Morocco's was 20% Pre-FTA and 15% Post-FTA. Consulting the data, a student claims that joining an FTA increases the rate of growth of a country's total agricultural exports.</p>",
        "stem": "<p>Which choice best describes data that weaken the student's claim?</p>",
        "choices": [
            "Although agricultural exports from Jordan decreased over the five years before JOFTA, a reversal in this trend was observed over the five years after Jordan joined JOFTA.",
            "Over the five years after Guatemala joined CAFTA-DR, agricultural exports from Guatemala grew at a rate of about 20.1 percent, which is higher than the rate over the five years before Guatemala joined the agreement.",
            "All the countries shown had positive growth in agricultural exports over the five years after joining their respective FTAs, but their rates of export growth varied.",
            "Although agricultural exports from Morocco grew over the five years after Morocco joined MAFTA, their growth rate was even higher in the five years before MAFTA."
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. To weaken the claim that FTAs always increase export growth rates, one points to Morocco, where the export growth rate actually declined after joining MAFTA compared to the prior five years.</p>"
    },
    {
        "id": "dec5-rw1-13",
        "section": "Reading & Writing",
        "domain": "Information and Ideas",
        "skill": "Command of Evidence",
        "difficulty": "Hard",
        "band": 6,
        "type": "mcq",
        "stimulus": "<p><b>Average Ratings of Perceived Personality Traits of Dogs and Human Willingness to Keep or Interact with Them</b></p><table class=\"data\"><thead><tr><th>Image ID number</th><th>Irises</th><th>Friendly (0–5)</th><th>Mature (0–5)</th><th>Would keep (0–3)</th><th>Would interact with (0–3)</th></tr></thead><tbody><tr><td>20</td><td>light</td><td>2.08</td><td>4.06</td><td>1.50</td><td>1.75</td></tr><tr><td>14</td><td>light</td><td>2.11</td><td>3.27</td><td>1.55</td><td>1.85</td></tr><tr><td>6</td><td>dark</td><td>4.03</td><td>2.95</td><td>1.85</td><td>2.15</td></tr><tr><td>3</td><td>dark</td><td>3.88</td><td>2.51</td><td>2.35</td><td>2.65</td></tr></tbody></table><p>Dogs and modern gray wolves share a recent wolf ancestor from which dogs were domesticated. Noting that dogs tend to have darker irises than gray wolves do, Akitsugu Konno et al. presented facial images of dogs with a range of iris colors to human participants, who rated the dogs' personality traits and their own attitudes toward the dogs. On the basis of their findings, Konno et al. concluded that the dog-wolf iris pattern may be an effect of human selection for a positively perceived trait during domestication.</p>",
        "stem": "<p>Which choice best describes data from the table that support Konno et al.'s conclusion?</p>",
        "choices": [
            "Participants rated the dogs in images 3 and 6 as friendlier than the dogs in images 14 and 20 and indicated that they were more willing to interact with or keep the dogs in the former two images than the dogs in the latter two images.",
            "Participants rated the dog in image 6 as friendlier than the dog in image 3 and rated the dog in image 14 as friendlier than the dog in image 20.",
            "Participants rated the irises of the dogs in images 3 and 6 as darker than the irises of the dogs in images 14 and 20.",
            "Participants rated the dogs in images 14 and 20 as more mature than the dogs in images 3 and 6 and indicated that they were more willing to interact with or keep the dogs in the former two images than the dogs in the latter two images."
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. The conclusion states that humans selected for darker irises because they perceived them positively. Dogs with dark irises (images 3 and 6) had substantially higher ratings for friendliness (around 4.0 vs 2.1) and higher willingness to keep and interact with them.</p>"
    },
    {
        "id": "dec5-rw1-14",
        "section": "Reading & Writing",
        "domain": "Information and Ideas",
        "skill": "Command of Evidence",
        "difficulty": "Hard",
        "band": 6,
        "type": "mcq",
        "stimulus": "<p><b>Four European High-Speed Rail Hubs</b></p><table class=\"data\"><thead><tr><th>Hub</th><th>Country</th><th>Hub type</th></tr></thead><tbody><tr><td>Belfort-Montbéliard TGV</td><td>France</td><td>distributed services (urban periphery)</td></tr><tr><td>København H</td><td>Denmark</td><td>existing hub (urban)</td></tr><tr><td>Kassel-Wilhelmshöhe</td><td>Germany</td><td>distributed services (urban periphery)</td></tr><tr><td>Stuttgart Hbf</td><td>Germany</td><td>existing hub (urban)</td></tr></tbody></table><p>Installing a new high-speed rail (HSR) hub in an area has the potential to boost residential development nearby, though the amount and type of development vary considerably by location. This potential is greatest when HSR hubs are established in areas far away from city centers, as these locations tend to have more available land for redevelopment into residential areas.</p>",
        "stem": "<p>Which statement is best supported by information from the text and table?</p>",
        "choices": [
            "The area around København H has greater potential for residential development than the area around Stuttgart Hbf does.",
            "The area around Kassel-Wilhelmshöhe has greater potential for residential development than the area around København H does.",
            "The area around København H has greater potential for residential development than the area around Belfort-Montbéliard TGV does.",
            "The area around Kassel-Wilhelmshöhe has greater potential for residential development than the area around Belfort-Montbéliard TGV does."
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. According to the text, potential for residential development is greatest in areas far from city centers (urban periphery). Kassel-Wilhelmshöhe is located in the urban periphery, while København H is an urban existing hub in a city center.</p>"
    },
    {
        "id": "dec5-rw1-15",
        "section": "Reading & Writing",
        "domain": "Standard English Conventions",
        "skill": "Boundaries",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>Fulfilling their myriad duties with grace and goodwill, ________ in 2019.</p><p>Which choice completes the text so that it conforms to the conventions of Standard English?</p>",
        "choices": [
            "a total of 11,595,425 departing passengers were boarded by employees at Ronald Reagan Washington National Airport",
            "employees at Ronald Reagan Washington National Airport boarded a total of 11,595,425 departing passengers",
            "Ronald Reagan Washington National Airport saw a total of 11,595,425 departing passengers boarded by employees",
            "flights at Ronald Reagan Washington National Airport were boarded by a total of 11,595,425 departing passengers"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. The introductory modifying phrase \"Fulfilling their myriad duties with grace and goodwill\" must logically modify \"employees,\" who are the people performing those duties.</p>"
    },
    {
        "id": "dec5-rw1-16",
        "section": "Reading & Writing",
        "domain": "Standard English Conventions",
        "skill": "Form, Structure, and Sense",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>Skeletal muscles are attached to bones. One bone, the femur, has a skeletal muscle attached to ________ called the vastus medialis.</p><p>Which choice completes the text so that it conforms to the conventions of Standard English?</p>",
        "choices": [
            "them",
            "it",
            "him",
            "her"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. The singular pronoun \"it\" correctly refers back to the singular noun \"One bone, the femur.\"</p>"
    },
    {
        "id": "dec5-rw1-17",
        "section": "Reading & Writing",
        "domain": "Standard English Conventions",
        "skill": "Boundaries",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>For nearly nine years, Swedish runner Gunder Hägg held the world record for the mile, a record that stood at 4:01.4 until it was broken in 1954 by an English medical ________ who ran the first sub-four-minute mile.</p><p>Which choice completes the text so that it conforms to the conventions of Standard English?</p>",
        "choices": [
            "student, Roger Bannister",
            "student Roger Bannister",
            "student Roger Bannister,",
            "student, Roger Bannister,"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. \"Roger Bannister\" is a restrictive appositive specifying which medical student broke the record, so no commas should separate \"student\" from \"Roger Bannister,\" nor should there be a comma before the essential relative clause \"who ran...\".</p>"
    },
    {
        "id": "dec5-rw1-18",
        "section": "Reading & Writing",
        "domain": "Standard English Conventions",
        "skill": "Form, Structure, and Sense",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>In the nineteenth century, Elizabeth Cady Stanton and Susan B. Anthony ________ for women's right to vote in the United States.</p><p>Which choice completes the text so that it conforms to the conventions of Standard English?</p>",
        "choices": [
            "campaigning",
            "to campaign",
            "campaigned",
            "having campaigned"
        ],
        "answer": ["C"],
        "rationale": "<p>Choice C is correct. The sentence requires a conjugated main past-tense verb (\"campaigned\") to establish a complete independent clause.</p>"
    },
    {
        "id": "dec5-rw1-19",
        "section": "Reading & Writing",
        "domain": "Standard English Conventions",
        "skill": "Boundaries",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "",
        "stem": "<p>The city of Delhi, India, first opened its rapid transit ________ in 2002.</p><p>Which choice completes the text so that it conforms to the conventions of Standard English?</p>",
        "choices": [
            "system the Delhi Metro,",
            "system, the Delhi Metro,",
            "system: the Delhi Metro",
            "system, the Delhi Metro"
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. \"the Delhi Metro\" is a nonrestrictive appositive renaming \"rapid transit system,\" requiring a pair of commas before and after it.</p>"
    },
    {
        "id": "dec5-rw1-20",
        "section": "Reading & Writing",
        "domain": "Expression of Ideas",
        "skill": "Transitions",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "<p>Formerly known as the Indiana Territory, Indiana was granted statehood by a vote of the US Congress on December 11, 1816, making Indiana the 19th US state. By comparison, as one of the nation's original thirteen colonies, Connecticut became a state when it ratified the US Constitution on January 9, 1788. ________ New York attained statehood by ratifying the Constitution, becoming the 11th US state on July 26, 1788.</p>",
        "stem": "<p>Which choice completes the text with the most logical transition?</p>",
        "choices": [
            "Nevertheless,",
            "For example,",
            "Likewise,",
            "Therefore,"
        ],
        "answer": ["C"],
        "rationale": "<p>Choice C is correct. \"Likewise\" indicates similarity; New York attained statehood in the same manner as Connecticut (by ratifying the Constitution in 1788 as one of the original colonies).</p>"
    },
    {
        "id": "dec5-rw1-21",
        "section": "Reading & Writing",
        "domain": "Expression of Ideas",
        "skill": "Transitions",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "<p>From mountains to monuments, deserts to rainforests, and isolated islands to teeming cities, the sites on UNESCO's World Heritage List are chosen because they hold cultural or natural value that the organization wishes to preserve for future generations. ________ in 2008, UNESCO recognized the importance of France's Lagoons of New Caledonia, making up one of the largest reef systems in the world, by adding them to the list as a natural heritage site.</p>",
        "stem": "<p>Which choice completes the text with the most logical transition?</p>",
        "choices": [
            "By contrast,",
            "Next,",
            "Accordingly,",
            "In other words,"
        ],
        "answer": ["C"],
        "rationale": "<p>Choice C is correct. \"Accordingly\" connects the general principle (UNESCO selects sites with valuable natural features) with the logical result/action taken (they added France's Lagoons to the list).</p>"
    },
    {
        "id": "dec5-rw1-22",
        "section": "Reading & Writing",
        "domain": "Expression of Ideas",
        "skill": "Transitions",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "<p>Generally, sleek vehicles are more aerodynamic than bulkier ones. The streamlined nose of the F-104 Starfighter jet, ________ helps it glide through wind with relative ease, while a boxy pickup truck encounters more wind resistance, making it less aerodynamic.</p>",
        "stem": "<p>Which choice completes the text with the most logical transition?</p>",
        "choices": [
            "however,",
            "meanwhile,",
            "for instance,",
            "additionally,"
        ],
        "answer": ["C"],
        "rationale": "<p>Choice C is correct. The F-104 Starfighter jet serves as a concrete example of a sleek vehicle with high aerodynamic efficiency.</p>"
    },
    {
        "id": "dec5-rw1-23",
        "section": "Reading & Writing",
        "domain": "Expression of Ideas",
        "skill": "Transitions",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "<p>When ordering the branches of the Yukon River system by Hack's method, one begins with the riverway's lowest point, the Yukon River. ________ when using Strahler's method, one begins at the top of the river system, with the Kanuti River and other tributaries fed by the riverway's source, Alaska's Llewellyn Glacier.</p>",
        "stem": "<p>Which choice completes the text with the most logical transition?</p>",
        "choices": [
            "Indeed,",
            "Specifically,",
            "Alternatively,",
            "In other words,"
        ],
        "answer": ["C"],
        "rationale": "<p>Choice C is correct. \"Alternatively\" introduces a contrasting, alternative method (Strahler's method) for ordering river branches.</p>"
    },
    {
        "id": "dec5-rw1-24",
        "section": "Reading & Writing",
        "domain": "Expression of Ideas",
        "skill": "Rhetorical Synthesis",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "<p>While researching a topic, a student has taken the following notes:</p><ul><li>The cuneiform script is the earliest known set of symbols used for writing.</li><li>Sumerian was one of the first languages to be written using the cuneiform script.</li><li>Sumerian was a language in ancient Mesopotamia (present-day Iraq).</li><li>Clay tablets with Sumerian writing have been found there.</li><li>Some of these tablets are almost 5,000 years old.</li></ul>",
        "stem": "<p>The student wants to identify a language that was written using the cuneiform script. Which choice most effectively uses relevant information from the notes to accomplish this goal?</p>",
        "choices": [
            "Examples of Mesopotamian writing that are nearly 5,000 years old have been found.",
            "Clay tablets with cuneiform script have been found in present-day Iraq.",
            "A language in ancient Mesopotamia used the cuneiform script for writing.",
            "Sumerian, an ancient Mesopotamian language, was written using the cuneiform script."
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. It directly identifies Sumerian as a specific language written using the cuneiform script.</p>"
    },
    {
        "id": "dec5-rw1-25",
        "section": "Reading & Writing",
        "domain": "Expression of Ideas",
        "skill": "Rhetorical Synthesis",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "<p>While researching a topic, a student has taken the following notes:</p><ul><li>The James River National Wildlife Refuge (NWR) is a protected natural area in Virginia.</li><li>It encompasses 4,147 acres.</li><li>The James River NWR was established to safeguard the habitat of the bald eagle, an endangered species.</li><li>The James River NWR is managed by the US Fish & Wildlife Service.</li><li>The US Fish & Wildlife Service limits human activities in the area.</li></ul>",
        "stem": "<p>The student wants to emphasize the role the US Fish & Wildlife Service plays in safeguarding the habitat of the bald eagle. Which choice most effectively uses relevant information from the notes to accomplish this goal?</p>",
        "choices": [
            "The 4,147-acre James River NWR was established to safeguard the habitat of the bald eagle, an endangered species.",
            "Human activities are limited in the James River NWR, a protected natural area in Virginia.",
            "Home to the bald eagle, the James River NWR is located in Virginia, where it encompasses 4,147 acres.",
            "By limiting human activities in the James River NWR, the US Fish & Wildlife Service safeguards the habitat of the bald eagle."
        ],
        "answer": ["D"],
        "rationale": "<p>Choice D is correct. It explicitly highlights how the US Fish & Wildlife Service acts (by limiting human activities) to protect the bald eagle's habitat.</p>"
    },
    {
        "id": "dec5-rw1-26",
        "section": "Reading & Writing",
        "domain": "Expression of Ideas",
        "skill": "Rhetorical Synthesis",
        "difficulty": "Medium",
        "band": 4,
        "type": "mcq",
        "stimulus": "<p>A student has taken the following notes:</p><ul><li>A team of researchers led by Guanning Pang discovered that inactive volcanoes in the Cascade Range have large underground magma chambers 3 to 9 miles below their surface.</li><li>Some of these volcanoes have been dormant for thousands of years.</li><li>Researchers detected magma by tracking earthquake waves that slowed down when passing through chambers of magma consisting of 3% to 32% melted rock.</li><li>Magma chambers need over 35% liquid rock to potentially erupt.</li><li>These findings challenge the scientific theory that magma chambers only exist right before eruptions.</li><li>The discovery could improve volcano monitoring and eruption prediction methods.</li></ul>",
        "stem": "<p>A student wants to undermine a scientific assumption about magma chambers. Which choice most effectively uses relevant information from the notes to accomplish this goal?</p>",
        "choices": [
            "Scientists found inactive Cascade Range volcanoes with large magma chambers below their surface, challenging the theory that magma chambers only exist right before eruptions.",
            "Magma chambers need over 35% liquid rock to potentially erupt, refuting the assumption that volcanoes dormant for thousands of years have melted rock below.",
            "By tracking earthquake waves, Pang found that magma reservoirs sit 3 to 9 miles below the Cascade Range volcanoes' surface and need over 35% liquid magma to potentially erupt.",
            "Researchers detected magma chambers by tracking earthquake waves through partially melted rock, improving volcano monitoring and eruption prediction methods for dormant volcanoes."
        ],
        "answer": ["A"],
        "rationale": "<p>Choice A is correct. It directly undermines the assumption/theory that magma chambers only form right before an eruption by showing they exist below inactive volcanoes dormant for thousands of years.</p>"
    },
    {
        "id": "dec5-rw1-27",
        "section": "Reading & Writing",
        "domain": "Expression of Ideas",
        "skill": "Rhetorical Synthesis",
        "difficulty": "Easy",
        "band": 3,
        "type": "mcq",
        "stimulus": "<p>While researching a topic, a student has taken the following notes:</p><ul><li>Kōichirō Nishikawa is a Japanese particle physicist.</li><li>Particle physicists study subatomic particles.</li><li>Neutrinos are some of the least understood subatomic particles.</li><li>Neutrinos were first discovered in the mid-twentieth century.</li><li>Nishikawa is known for his research on neutrino oscillations.</li></ul>",
        "stem": "<p>The student wants to provide an example of a particle physicist whose research focuses on neutrinos. Which choice most effectively uses relevant information from the notes to accomplish this goal?</p>",
        "choices": [
            "By studying neutrino oscillations—to name just one example—particle physicists can learn more about neutrinos.",
            "Particle physicist Kōichirō Nishikawa is known for his research on neutrino oscillations.",
            "Neutrinos are a type of subatomic particle that particle physicists are still trying to understand.",
            "The research done on neutrino oscillations exemplifies the work particle physicists do to advance our understanding of subatomic particles."
        ],
        "answer": ["B"],
        "rationale": "<p>Choice B is correct. It explicitly names the physicist (Kōichirō Nishikawa) and states that his research focuses on neutrinos (neutrino oscillations).</p>"
    }
]

print(f"Prepared RW Module 1: {len(rw1_questions)} questions")
