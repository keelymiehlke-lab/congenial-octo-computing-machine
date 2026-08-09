import json

# Load current file
with open('/home/team/shared/app/public/data/story_companion.json') as f:
    data = json.load(f)

# Convert the stories dict for lookup
stories_by_id = {s['id']: s for s in data['stories']}

# ==============================
# CREATION - polish Adam and Eve
# ==============================
s = stories_by_id['creation']
old = s['narrative']

# Replace Adam breathing moment
old_adam = "But one thing remained.\n\nGod knelt in the dust. He scooped up a handful of earth \u2014 ordinary clay, moist and dark \u2014 and began to shape it. Fingers working, forming, smoothing. The shape of shoulders. The curve of a spine. The line of a jaw. When the form was complete, God leaned down and breathed into its nostrils. His own breath \u2014 the breath of life \u2014 poured into the clay.\n\nThe man opened his eyes.\n\nHe drew air into his lungs for the first time. He blinked at the light. He sat up, his hands pressing into the grass, and looked around at the world that had been waiting for him."

new_adam = "But one thing remained.\n\nGod knelt in the dust.\n\nHe scooped up a handful of earth \u2014 ordinary clay, moist and dark \u2014 and began to shape it. Fingers working, forming, smoothing. The curve of the shoulders. The line of the spine. The quiet architecture of a human frame emerging between His hands. When the form was complete, God paused. Then He lowered His mouth to the clay nostrils and breathed.\n\nThe breath of God poured into the dust.\n\nNothing moved.\n\nAnd then \u2014 the chest rose.\n\nThe man\u2019s eyelids trembled. They opened. Light, for the first time, fell across human eyes. He drew air into lungs that had never known air, and he blinked, and he saw. He pressed his palms into the grass \u2014 the cool, damp grass \u2014 and pushed himself up. He looked at the world that had been waiting for him since before there was light."

s['narrative'] = s['narrative'].replace(old_adam, new_adam)

# Replace Eve awakening moment
old_eve = "So God caused a deep sleep to fall upon the man. While he slept, God took a rib from his side and closed the flesh. From that rib, He fashioned a woman.\n\nWhen the man woke, she was there.\n\nHe caught his breath. He looked at her \u2014 the curve of her face, the light in her eyes \u2014 and he knew. 'This,' he said, his voice breaking with wonder, 'this at last is bone of my bones and flesh of my flesh. She shall be called Woman.'\n\nThey stood together in the garden, naked and unashamed. The air was warm. The trees swayed gently. In the cool of the evening, they heard the sound of God walking in the garden, and they were not afraid."

new_eve = "So God caused a deep sleep to fall upon the man. He did not dream. He simply sank into the dark, and while he lay there, God reached into his side, took something, and closed the flesh.\n\nWhen the man woke, she was there.\n\nHe forgot to breathe.\n\nShe stood before him, still strange to her own limbs, unsure of her own weight. The light fell through the leaves and across her face. She turned her head and saw him watching her. Neither of them spoke.\n\nThen the man said, very slowly, as if tasting each word: 'This. At last. This is bone of my bones and flesh of my flesh. She shall be called Woman.'\n\nShe looked at him. She did not yet know what the word meant. But she knew it was true.\n\nThey stood together in the garden, naked and unashamed. The air was warm. The trees swayed gently above them. In the cool of the evening, they heard footsteps approaching through the garden, and they were not afraid."

s['narrative'] = s['narrative'].replace(old_eve, new_eve)

# ==============================
# FALL - polish serpent, bite, sacrifice, departure
# ==============================
s = stories_by_id['fall']

old_serpent = "The serpent spoke.\n\nIts voice was low and smooth, like honey poured over stone. 'Did God really say you cannot eat from any tree in this garden?'\n\nThe woman felt a chill run down her spine \u2014 not cold, but something new. Something she had never felt before. The voice was questioning what she knew to be true.\n\nShe answered carefully. 'We may eat from any tree we wish. But God told us not to eat from the tree in the middle of the garden. He said if we touch it, we will die.'\n\nThe serpent swayed closer. Its eyes locked onto hers. 'Die?' It laughed softly. 'You will not die. God knows that the day you eat from that tree, your eyes will be opened. You will be like Him \u2014 knowing good and evil.'"

new_serpent = "The serpent spoke.\n\nIts voice was low and smooth, like honey poured over stone. 'Did God really say you cannot eat from any tree in this garden?'\n\nThe woman\u2019s hands went still. The question hung in the air between them. She had never heard that question before. It sounded innocent, and it sounded like a trap, and she could not tell the difference.\n\nShe answered slowly. 'We may eat from any tree. But God told us not to eat from the tree in the middle of the garden. He told us \u2014 if we touch it, we will die.'\n\nThe serpent swayed closer. Its eyes held hers. 'Die?' The word seemed to amuse it. 'You will not die. God knows that the day you eat from that tree, your eyes will open. You will be like Him. Knowing good. And knowing evil.'\n\nIt let the words settle. Knowing \u2014 like Him. To know what He knows. To see what He sees."

s['narrative'] = s['narrative'].replace(old_serpent, new_serpent)

old_bite = "Her hand reached out. The skin of the fruit was warm and smooth beneath her fingers. She plucked it. Bit into it.\n\nThe juice burst across her tongue \u2014 sweet, then bitter. She turned to find the man, and she gave it to him. He looked at the fruit in her hand, then at her eyes, which were wide and strange. He took it. He ate.\n\nAnd the world broke."

new_bite = "Her hand reached out.\n\nHer fingers touched the skin of the fruit. It was warm. Smooth. Perfect. She plucked it slowly, and the branch trembled.\n\nShe looked at what she held. It glowed in her palm. She raised it to her mouth. Her teeth broke the skin. The juice burst across her tongue \u2014 sweet at first, and then something else. She swallowed. The world did not end. The sun did not fall from the sky. Nothing happened. Nothing, except that she was changed.\n\nShe turned and walked back to the man. She held the fruit out to him. He looked at her eyes \u2014 wide, strange, full of something he had never seen there before. He looked at the fruit. He took it. He ate.\n\nAnd the world broke."

s['narrative'] = s['narrative'].replace(old_bite, new_bite)

old_sacrifice = "Then God did something unexpected.\n\nHe killed an animal.\n\nThe first death. The man and the woman watched as God took the life of a creature to cover their nakedness. The blood was warm and red. The skins were soft. God Himself dressed them, His hands gentle even in judgment."

new_sacrifice = "Then God did something they did not expect.\n\nGod reached for an animal.\n\nThe creature did not understand. It stood there, trusting, its eyes soft and unaware. God\u2019s hand moved. There was a sound \u2014 quick, wet, final. The creature crumpled. Its blood ran out onto the earth.\n\nThe first death.\n\nThe man flinched. The woman gasped and turned her face away. The blood was warm. It was red. It smelled of copper and life. God\u2019s hands worked the skin free, gently, deliberately, and then He knelt before them and dressed them in the soft hides. His hands were gentle. But the blood was on His fingers."

s['narrative'] = s['narrative'].replace(old_sacrifice, new_sacrifice)

old_departure = "The man took the woman\u2019s hand. They stepped through the gate together. Behind them, the garden burned with light. Ahead of them, the wilderness stretched out, wild and untamed.\n\nBut as they walked into the unknown, the woman pressed one hand to her belly. The man put his arm around her. Somewhere, deep inside them, a seed of hope had been planted. The serpent would strike at the heel. But the offspring would crush the head."

new_departure = "The man took the woman\u2019s hand. Her fingers were cold. They stepped through the gate together, and the light of the flaming sword fell across their backs.\n\nBehind them, the garden burned.\n\nAhead of them, the wilderness stretched out \u2014 wild, untamed, full of thorns and stones and things that would hurt them. The wind picked up. The man tightened his grip on her hand.\n\nShe did not look back. But her free hand moved, almost without her knowing it, and came to rest on her belly. She did not know why she did it. But her fingers stayed there, pressed against the place where life would grow.\n\nThe man saw. He put his arm around her, and they walked on together.\n\nThe serpent would strike at the heel. But the offspring would crush the head."

s['narrative'] = s['narrative'].replace(old_departure, new_departure)

# ==============================
# CAIN & ABEL - polish walk, silence, curse
# ==============================
s = stories_by_id['cain_abel']

old_walk = "Later, he found Abel alone in the field.\n\nThe sun was high. The grass was dry. Abel looked up as Cain approached, a smile forming \u2014 but it froze when he saw his brother's face.\n\n'Let's go out to the field,' Cain said. His voice was flat.\n\nAbel nodded. They walked together through the tall grass. A bird sang somewhere. The wind moved through the wheat. Abel opened his mouth to say something \u2014 maybe about the lambs, maybe about the weather, maybe about nothing at all.\n\nHe never finished the sentence.\n\nCain's hands were already moving. The rock \u2014 or was it a tool? \u2014 connected with Abel's skull. The sound was wet, final. Abel's eyes went wide, then empty. He crumpled to the ground like a dropped garment. The wheat around him turned red."

new_walk = "Later, he found Abel alone in the field.\n\nThe sun was high and white. The grass was dry and brittle. Abel sat among the sheep, a lamb across his lap, his hands gentle on its wool. He looked up as Cain approached, and a smile began to form on his face \u2014 but it stopped halfway.\n\nThere was something in Cain\u2019s eyes that Abel had never seen before. The lamb bleated, and Abel\u2019s hands stilled on its fur.\n\n\u2018Let\u2019s go out to the field,\u2019 Cain said.\n\nHis voice was flat. Abel heard the flatness. He felt the lamb shift beneath his hands. He could have said no. He could have stayed with the sheep. Instead, he set the lamb down gently and stood.\n\nThey walked together through the tall wheat. The stalks brushed against their legs. A bird sang somewhere high above, oblivious. The wind moved through the grain in long, slow waves. Abel opened his mouth to say something \u2014 maybe about the lambs, maybe about the weather, maybe nothing at all.\n\nHe never finished.\n\nCain\u2019s hand was already moving. The stone met Abel\u2019s skull. The sound was wet and final, and Abel\u2019s eyes did not close. They went wide, then empty, and he fell backward into the wheat. The stalks swallowed him. The wheat around his head turned red."

s['narrative'] = s['narrative'].replace(old_walk, new_walk)

old_where = "God's voice found him in the silence. 'Where is Abel, your brother?'\n\nCain wiped his hands on his tunic. 'I don't know,' he said. 'Am I my brother's keeper?'"

new_where = "The silence stretched.\n\nCain stood alone in the field. The wind had died. The bird had stopped singing. The only sound was his own breathing, and even that seemed too loud.\n\nThen a voice spoke from the empty air. It was not loud. It did not need to be.\n\n\u2018Where is Abel, your brother?\u2019\n\nCain looked down at his hands. The blood was drying now, flaking, turning brown. He wiped them on his tunic. It did not come off completely.\n\n\u2018I don\u2019t know,\u2019 he said. \u2018Am I my brother\u2019s keeper?\u2019"

s['narrative'] = s['narrative'].replace(old_where, new_where)

old_curse_cain = "'What have you done?' God's voice was terrible now, not loud but deep, like the rumble before an earthquake. 'Listen. Your brother's blood is crying out to me from the ground. The ground that opened its mouth to receive your brother's blood will now refuse to yield to you. You will be a fugitive, a wanderer on the earth.'\n\nCain felt the ground beneath his feet shift. The soil that had always been his ally, his livelihood, his identity \u2014 it was pulling away from him."

new_curse_cain = "\u2018What have you done?\u2019\n\nGod\u2019s voice was quiet now. That was worse. The quiet was heavier than thunder.\n\n\u2018Listen.\u2019\n\nCain listened. The wind was still dead. The birds were silent. But beneath the silence, something else was there. A sound. A voice \u2014 thin, red, rising from the wheat.\n\n\u2018Your brother\u2019s blood is crying out to me from the ground. And the ground \u2014 the ground that opened its mouth to receive it \u2014 will never yield to you again. You will be a fugitive. A wanderer on the earth.\u2019\n\nCain looked down. The soil beneath his feet seemed to shift. To pull away. The ground that had always been his ally, his livelihood, his identity \u2014 it was withdrawing from him like a breath held back."

s['narrative'] = s['narrative'].replace(old_curse_cain, new_curse_cain)

# ==============================
# NOAH - polish grief, door, olive, covenant
# ==============================
s = stories_by_id['noah']

old_grief = "And God looked at what His creation had become. It grieved Him to His heart.\n\nThe God who had called the world 'very good' wept. He repented that He had made humanity. The sorrow of the Creator was deeper than any ocean that had not yet been formed."

new_grief = "And God looked at what His creation had become.\n\nHe looked at the cities where violence laughed in the streets. He looked at the hearts where every thought was only evil, and all the time. He looked at the world He had called \u2018very good\u2019 \u2014 the garden, the animals, the first morning, the first pair walking hand in hand in the cool of the day. He looked at what they had made of it.\n\nAnd then, in the silence before the storm, the Creator did something that no creature saw.\n\nHe bowed His head. His shoulders shook. The God who had spoken galaxies into being \u2014 wept."

s['narrative'] = s['narrative'].replace(old_grief, new_grief)

old_door = "And the Lord shut the door.\n\nThe light from outside vanished. The inside of the ark was dark and close. The animals shifted and lowed. And then \u2014 the first drop of rain struck the roof.\n\nIt sounded like a single drumbeat."

new_door = "God Himself reached down and pulled the door closed.\n\nThe great timber swung inward. The light from outside narrowed to a seam, then vanished. The inside of the ark went dark, close, full of the warmth and breath of animals. They shifted in the darkness. Someone \u2014 Ham? Japheth? \u2014 let out a shaky breath.\n\nNoah stood in the dark, one hand still on the timbers. He could not see his hand in front of his face. But he could hear \u2014 the animals lowing, the wood creaking, his own heartbeat.\n\nAnd then, from somewhere above, a sound he had never heard before.\n\nA single drop of water struck the roof.\n\nIt sounded like a finger tapping on the world\u2019s door."

s['narrative'] = s['narrative'].replace(old_door, new_door)

old_olive = "He sent out a dove. It returned, exhausted, its wings trembling. Noah reached out his hand and brought it back inside.\n\nSeven days later, he sent the dove again. It returned with an olive leaf in its beak \u2014 fresh, green, alive.\n\nNoah wept."

new_olive = "He sent out a dove.\n\nThe white bird circled once, then flew toward the horizon. Noah watched until it was smaller than his fingernail, then until it was nothing. He waited. The sky was empty.\n\nAt dusk, a speck appeared. The dove came beating back, its wings laboring, its chest heaving. It landed on Noah\u2019s outstretched hand, trembling, and he brought it inside.\n\nSeven days. He waited seven more days, and then he sent it out again.\n\nThe dove did not return at dusk. The hours passed. The sky darkened, and Noah told himself she was gone.\n\nThen, just as the last light was fading, he saw her. She was flying low, heavy, and there was something in her beak. He reached out his hand. She landed. And in her beak was an olive branch \u2014 fresh, green, the leaf still wet with sap.\n\nNoah\u2019s hand trembled. He did not weep. But his hand shook as he held the leaf, and he could not seem to let it go."

s['narrative'] = s['narrative'].replace(old_olive, new_olive)

old_covenant = "Noah removed the covering of the ark. He stepped onto the wet ground. The world was silent. The sky was clear. The rainbow stretched from one horizon to the other \u2014 brilliant, impossible, a bow of light laid down across the heavens.\n\nGod spoke: 'I set my rainbow in the cloud. It shall be the sign of my covenant with the earth. Never again will the waters become a flood to destroy all flesh. While the earth remains, seedtime and harvest, cold and heat, summer and winter, day and night, shall not cease.'\n\nNoah built an altar. He fell to his knees. The smoke of the sacrifice rose, and the smell of it \u2014 the smell of worship, of gratitude, of a new beginning \u2014 filled the air.\n\nThe rainbow burned overhead. The world was clean. The world was new.\n\nBut Noah would never forget the sound of rain."

new_covenant = "Noah pulled back the covering. Light flooded in, and he had to close his eyes. When he opened them, the world was silent.\n\nThe water was gone. The mud was drying. The sky was clear, empty, pale blue from one edge of the world to the other. He stepped out onto the wet ground. It squelched beneath his feet. The air was clean and cold.\n\nAnd then \u2014 light broke across the sky. Not sunlight. Something else. A band of colors, arching from the horizon up into the clouds \u2014 red, gold, green, blue \u2014 a bow of light laid down across the heavens, as if God had set aside His weapon and called it peace.\n\nGod spoke into the silence. Not from heaven this time. From the air around him.\n\n\u2018I set my rainbow in the cloud. It shall be the sign of my covenant with the earth. Never again will the waters become a flood to destroy all flesh. While the earth remains \u2014 seedtime and harvest, cold and heat, summer and winter, day and night \u2014 shall not cease.\u2019\n\nNoah fell to his knees on the wet ground. He built an altar, stone by stone. He lit the sacrifice, and the smoke rose straight up into the still air. The rainbow burned overhead. The world was clean. The world was new.\n\nBut somewhere in the back of his mind, Noah could still hear it: the sound of rain."

s['narrative'] = s['narrative'].replace(old_covenant, new_covenant)

# ==============================
# BABEL - polish God's perspective, confusion
# ==============================
s = stories_by_id['babel']

old_god_sees = "God came down to see what they were building. The language is almost comic: they were building a tower to touch the sky, and God had to 'come down' to see it. Their tower, from heaven's perspective, was a child's sandcastle. Their ambition, a toddler's tantrum.\n\nYet God did not laugh. He saw the heart beneath the brick. He saw what they were really building: not a tower, but a monument to themselves. 'Let us make a name for ourselves' \u2014 it was the same old sin, the same reaching for glory that had first appeared in a garden with a piece of fruit.\n\nGod looked at the united humanity, at their pride and their ambition. 'They are one people,' He said, 'with one language. If they have begun this, nothing they propose will be impossible for them.' It was not a compliment. It was a warning."

new_god_sees = "Then God looked down at what they were building. And He came to see it.\n\nThat is almost comic. They were building a tower to scrape the heavens, and God \u2014 who fills the heavens \u2014 had to lower Himself just to get a look at it. From where He sat, it was smaller than an ant\u2019s hill. From where He sat, their ambition was a child stacking pebbles by the shore and calling it a mountain.\n\nBut God did not laugh.\n\nHe looked at the bricks, the mortar, the scaffolding crawling with human industry \u2014 and He looked at the heart beneath it. He saw what they were really building: not a tower, but a name. A monument to themselves. \u2018Let us make a name for ourselves\u2019 \u2014 it was the same old hunger that had first appeared in a garden, reaching for a fruit that was not theirs.\n\nGod looked at them \u2014 united, ambitious, blind \u2014 and said: \u2018They are one people, with one language. Now, nothing they propose will be impossible for them.\u2019\n\nIt was not a compliment. It was a wound He saw coming."

s['narrative'] = s['narrative'].replace(old_god_sees, new_god_sees)

old_confusion = "A man on the scaffolding called down to his partner: 'Pass me another brick!' The partner looked up. 'Pass me what?' he said, his face blank. 'Brick!' the man shouted, waving his hand. 'Brick!' The partner shook his head. He had no idea what the man was saying.\n\nChaos spread through the city like fire. Everywhere, people stopped understanding each other. Orders became gibberish. Questions became noise. A man grabbed another by the shoulders, shouting, only to receive a confused stare."

new_confusion = "A man on the scaffolding called down to his partner. \u2018Pass me another brick.\u2019\n\nThe partner looked up. His face went blank, then puzzled. \u2018Pass... me... what?\u2019 he said, drawing out each word. He knew the sounds. They should have meant something. They did not.\n\n\u2018Brick!\u2019 the man shouted, his voice rising, waving his hand. \u2018Brick! Brick!\u2019\n\nThe partner shook his head slowly. \u2018I... I do not know what you are saying.\u2019\n\nUp and down the scaffolding, the same confusion spread. A foreman shouted orders that came out as noise. A bricklayer turned to ask for mortar and found himself staring at a stranger. Hands flew. Voices climbed. The tower that had echoed with the rhythm of shared purpose fell silent, then filled with a rising tide of panicked syllables, none of them making sense.\n\nA man grabbed another by the shoulders and shouted into his face. The second man did not understand. He pushed him away. Others joined. The harmony of Babel became the static of Babel, and within an hour, the tower was silent."

s['narrative'] = s['narrative'].replace(old_confusion, new_confusion)

# ==============================
# Write and verify
# ==============================
with open('/home/team/shared/app/public/data/story_companion.json', 'w') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

# Verify
with open('/home/team/shared/app/public/data/story_companion.json') as f:
    d = json.load(f)

print("POLISH PASS COMPLETE")
print(f"File: /home/team/shared/app/public/data/story_companion.json")

# Check key edits
checks = {
    'Creation Adam slowed': 'chest rose',
    'Creation Eve slowed': 'forgot to breathe',
    'Fall serpent slowed': 'hands went still',
    'Fall bite slowed': 'teeth broke',
    'Fall sacrifice slowed': 'smelled of copper',
    'Fall departure shown': 'fingers were cold',
    'Cain walk slowed': 'stalk brushed',
    'Cain silence stretched': 'The silence stretched',
    'Cain curse slowed': 'breath held back',
    'Noah grief expanded': 'shoulders shook',
    'Noah door slowed': 'finger tapping',
    'Noah olive slowed': 'He did not weep',
    'Noah covenant slowed': 'squelched beneath',
    'Babel God sees': "ant's hill",
    'Babel confusion': 'static of Babel',
}

all_passed = True
for label, keyword in checks.items():
    found = keyword in d['stories'][0]['narrative'] or keyword in d['stories'][1]['narrative'] or keyword in d['stories'][2]['narrative'] or keyword in d['stories'][3]['narrative'] or keyword in d['stories'][4]['narrative']
    # Find which story has it
    for s in d['stories']:
        if keyword in s['narrative']:
            status = f"✓ {s['id']}"
            break
    else:
        status = "✗ MISSING"
        all_passed = False
    print(f"  {label}: {status}")

print(f"\nAll checks passed: {all_passed}")