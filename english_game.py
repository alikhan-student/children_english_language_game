"""
SunnyWords - 500-Word Daily Life English Vocabulary Hub & Learning Game
Uses ONLY the Python standard library (json, pathlib, random, re, sys).

Run interactively in any terminal:
    python3 english_game.py
"""

import json
import random
import re
import sys
from pathlib import Path

TOPICS = {
    "home": "Home & Things",
    "family": "Family & People",
    "school": "School & Study",
    "actions": "Daily Actions",
    "body": "Body & Health",
    "food": "Food & Kitchen",
    "animals": "Animals",
    "nature": "Nature & Time",
    "clothes": "Clothes & Wear",
    "places": "Places & Travel",
}

BUILTIN_WORDS = [
    ('CHAIR', 'home', '🪑', 'Kursi', 'A seat with a back that you sit on at a table.', 'Please pull up a chair and sit down.', 'Starts with ch.'),
    ('TABLE', 'home', '🪵', 'Mez', 'A flat-topped piece of furniture where we eat or study.', 'Put your book on the wooden table.', 'Ends with ble.'),
    ('BED', 'home', '🛏️', 'Bistar', 'A soft place where you lie down and sleep at night.', 'I make my bed every morning.', 'Rhymes with red.'),
    ('DOOR', 'home', '🚪', 'Darwaza', 'You open and close this to walk into a room.', 'Please knock before you open the door.', 'Has two o letters.'),
    ('WINDOW', 'home', '🪟', 'Khidki', 'A glass opening in a wall that lets sunlight inside.', 'Look out the window at the blue sky.', 'Win + dow.'),
    ('KEY', 'home', '🔑', 'Chabi', 'A small metal tool used to lock or unlock a door.', 'Dad keeps the house key in his pocket.', 'Sounds like K + ee.'),
    ('LAMP', 'home', '💡', 'Batti / Lamp', 'A light on a table that helps you read in the dark.', 'Turn on the lamp before reading.', 'Rhymes with camp.'),
    ('SPOON', 'home', '🥄', 'Chammach', 'A curved utensil used for eating soup or cereal.', 'Use a clean spoon to stir your milk.', 'Starts with sp.'),
    ('CUP', 'home', '☕', 'Piyala / Cup', 'A small container with a handle for warm drinks.', 'Grandma poured tea into a white cup.', 'Rhymes with up.'),
    ('CLOCK', 'home', '🕒', 'Ghadi', 'A round device on a wall or desk that tells the time.', "The wall clock says eight o'clock.", 'Starts with cl.'),
    ('SOFA', 'home', '🛋️', 'Sofa', 'A long soft seat in the living room for two or three people.', 'Our family sits together on the soft sofa.', 'Two syllables: so-fa.'),
    ('PILLOW', 'home', '🛌', 'Takiya', 'A soft cushion you rest your head on when sleeping.', 'Rest your sleepy head on the fluffy pillow.', 'Has two l letters.'),
    ('BLANKET', 'home', '🧣', 'Kambal', 'A warm soft cover that keeps you cozy in bed.', 'Pull up the warm blanket on cold nights.', 'Starts with bl.'),
    ('RUG', 'home', '🧶', 'Qaleen / Chatai', 'A soft woven mat placed on the floor.', 'The cat likes to nap on the soft rug.', 'Rhymes with hug.'),
    ('MIRROR', 'home', '🪞', 'Aaina', 'Smooth glass that shows your face when you look in it.', 'Smile at yourself in the bathroom mirror.', 'Has three r letters.'),
    ('SHELF', 'home', '📚', 'Taak / Shelf', 'A flat board on a wall used to hold books or toys.', 'Place the storybook back on the shelf.', 'Ends with lf.'),
    ('DRAWER', 'home', '🗄️', 'Daraz', 'A sliding box inside a desk or dresser for storing things.', 'Keep your neat socks inside the top drawer.', 'Starts with dr.'),
    ('CABINET', 'home', '🚪', 'Almari', 'A cupboard with doors and shelves for dishes or supplies.', 'Plates are stacked inside the kitchen cabinet.', 'Three syllables: cab-i-net.'),
    ('CURTAIN', 'home', '🪟', 'Parda', 'Cloth hanging over a window to block bright light.', 'Pull the curtain open to see the sun.', 'Starts with cur.'),
    ('FAN', 'home', '🌀', 'Pankha', 'Spinning blades that blow cool air around a room.', 'Turn on the ceiling fan in summer.', 'Rhymes with can.'),
    ('BROOM', 'home', '🧹', 'Jhadu', 'A long-handled brush used to sweep dust off the floor.', 'Sweep the dry leaves with a broom.', 'Has two o letters.'),
    ('MOP', 'home', '🧽', 'Pocha', 'A soft sponge or cloth tool for washing wet floors.', 'Dad cleaned the spilled juice with a mop.', 'Rhymes with hop.'),
    ('BUCKET', 'home', '🪣', 'Balti', 'A deep round container with a handle for carrying water.', 'Fill the blue bucket with clean water.', 'Two syllables: buck-et.'),
    ('SOAP', 'home', '🧼', 'Sabun', 'What you rub with water to wash dirt off your hands.', 'Always wash your hands with soap before meals.', 'Starts with s and has oa.'),
    ('TOWEL', 'home', '🧻', 'Tauliya', 'A soft cloth used to dry your wet hands or face.', 'Dry your clean hands with a soft towel.', 'Starts with t.'),
    ('SINK', 'home', '🚰', 'Sink', 'A basin with a water tap for washing hands and dishes.', 'Rinse the apple under the kitchen sink.', 'Rhymes with pink.'),
    ('SHOWER', 'home', '🚿', 'Shower', 'A spray of warm water you stand under to get clean.', 'Take a quick warm shower after playing outside.', 'Starts with sh.'),
    ('BATH', 'home', '🛁', 'Nahana', 'A tub full of warm water for washing clean.', 'The baby splashed bubbles during his warm bath.', 'Ends with th.'),
    ('TOILET', 'home', '🚽', 'Washroom', 'A clean bathroom fixture that flushes with water.', 'Always wash your hands after using the toilet.', 'Two syllables: toi-let.'),
    ('LOCK', 'home', '🔒', 'Taala', 'A metal latch that keeps a door safely closed.', 'Turn the key to open the front lock.', 'Rhymes with clock.'),
    ('ROOF', 'home', '🏠', 'Chhat', 'The top covering of a house that keeps out rain.', 'Raindrops tapped gently on the red roof.', 'Has two o letters.'),
    ('WALL', 'home', '🧱', 'Deewar', 'A solid side of a room or building.', 'Hang the colorful painting on the wall.', 'Rhymes with ball.'),
    ('FLOOR', 'home', '🪵', 'Farsh', 'The flat bottom surface of a room that you walk on.', 'Pick up your toys from the floor.', 'Has two o letters.'),
    ('STAIRS', 'home', '🪜', 'Seedhiyan', 'Steps you walk up or down to reach another floor.', 'Hold the handrail when walking down the stairs.', 'Starts with st.'),
    ('GATE', 'home', '🚧', 'Gate / Phaatak', 'A hinged door in a garden fence or yard wall.', 'Close the garden gate behind you.', 'Rhymes with late.'),
    ('GARDEN', 'home', '🌷', 'Baghicha', 'A yard space where flowers and vegetables grow.', 'We planted red roses in our home garden.', 'Gar + den.'),
    ('PORCH', 'home', '🏡', 'Baraamda', 'A covered step or sitting area at the front door.', 'Grandpa sat on the sunny front porch.', 'Ends with ch.'),
    ('YARD', 'home', '🌿', 'Aangan', 'The grassy open ground around a house.', 'Kids played tag in the green back yard.', 'Rhymes with card.'),
    ('FENCE', 'home', '🪵', 'Baad', 'A wooden or wire barrier around a yard.', 'A painted white fence goes around the lawn.', 'Starts with f.'),
    ('BELL', 'home', '🔔', 'Ghanti', 'Something that rings to tell you someone is at the door.', 'Ring the front bell when you arrive.', 'Ends with double l.'),
    ('CANDLE', 'home', '🕯️', 'Mombatti', 'A stick of wax with a wick that gives a gentle flame.', 'Light a birthday candle on the cake.', 'Can + dle.'),
    ('MATCH', 'home', '🔥', 'Maachis', 'A small wooden stick used safely by adults to light a candle.', 'Only grown-ups strike a match carefully.', 'Ends with tch.'),
    ('RADIO', 'home', '📻', 'Radio', 'A device that plays music and news over the air.', 'We listened to cheerful music on the radio.', 'Starts with ra.'),
    ('PHONE', 'home', '📱', 'Phone', 'A device used to call and talk to family far away.', 'Call Grandma on the phone to say hello.', 'Ph sounds like f.'),
    ('SCREEN', 'home', '🖥️', 'Screen', 'The flat glass front on a TV, tablet, or computer.', 'Do not sit too close to the bright screen.', 'Starts with scr.'),
    ('CAMERA', 'home', '📷', 'Camera', 'A tool used to take happy family photographs.', 'Smile bright for the family camera!', 'Three syllables: cam-er-a.'),
    ('BATTERY', 'home', '🔋', 'Battery', 'A power cell that makes toys and flashlights work.', 'Put a fresh battery inside the toy car.', 'Has two t letters.'),
    ('CHARGER', 'home', '🔌', 'Charger', 'A cable that fills a phone or tablet with power.', 'Plug the charger into the wall safely.', 'Starts with ch.'),
    ('BASKET', 'home', '🧺', 'Tokri', 'A woven container used to hold fruit, toys, or laundry.', 'Put folded clothes inside the laundry basket.', 'Bas + ket.'),
    ('BOX', 'home', '📦', 'Dabba', 'A square cardboard or wooden container with sides.', 'Pack your markers inside the blue box.', 'Rhymes with fox.'),
    ('MOTHER', 'family', '👩', 'Ammi / Maa', 'A loving mom who cares for her children.', 'My mother reads me a bedtime story.', 'Starts with M.'),
    ('FATHER', 'family', '👨', 'Abbu / Baap', 'A loving dad who guides and protects his family.', 'My father helps me ride my bicycle.', 'Starts with F.'),
    ('SISTER', 'family', '👧', 'Behan', 'A girl who shares the same parents as you.', 'My little sister loves drawing butterflies.', 'Starts with sis.'),
    ('BROTHER', 'family', '👦', 'Bhai', 'A boy who shares the same parents as you.', 'My brother and I play catch outside.', 'Starts with br.'),
    ('FRIEND', 'family', '🤝', 'Dost', 'Someone you enjoy playing with, talking to, and helping.', 'A kind friend shares toys at school.', 'Remember i before e.'),
    ('TEACHER', 'family', '👩\u200d🏫', 'Ustad / Teacher', 'A person at school who helps children learn.', 'Our teacher smiled when we read aloud.', 'Teach + er.'),
    ('BABY', 'family', '👶', 'Chhota Bachcha', 'A very young child just learning to smile and crawl.', 'The happy baby clapped his tiny hands.', 'Two b letters.'),
    ('DOCTOR', 'family', '🩺', 'Doctor', 'A trained helper who cares for people when they feel sick.', 'The kind doctor checked my sore throat.', 'Ends with tor.'),
    ('NEIGHBOR', 'family', '🏡', 'Hamsaya / Padosi', 'A person who lives in the home next door to yours.', 'We wave hello to our friendly neighbor.', 'Starts with neigh.'),
    ('GRANDMA', 'family', '👵', 'Dadi / Nani', 'The loving mother of your mother or father.', 'Grandma bakes warm cookies on Sundays.', 'Grand + ma.'),
    ('GRANDPA', 'family', '👴', 'Dada / Nana', 'The loving father of your mother or father.', 'Grandpa tells funny stories about his childhood.', 'Grand + pa.'),
    ('AUNT', 'family', '👩', 'Khala / Phuppo', 'The sister of your mother or father.', 'My aunt brought fresh mangoes for us.', 'Spelled a-u-n-t.'),
    ('UNCLE', 'family', '👨', 'Mamu / Chacha', 'The brother of your mother or father.', 'My uncle taught me how to fly a kite.', 'Starts with un.'),
    ('COUSIN', 'family', '🧑\u200d🤝\u200d🧑', 'Cousin', 'The child of your aunt or uncle.', 'My cousin came over to play board games.', 'Starts with cou.'),
    ('FAMILY', 'family', '👨\u200d👩\u200d👧\u200d👦', 'Khandan / Gharwale', 'Parents, children, and relatives who love and support each other.', 'Our family eats dinner together every night.', 'Three syllables: fam-i-ly.'),
    ('PARENT', 'family', '👪', 'Walid / Walida', 'A mother or father who raises and cares for a child.', 'Every parent wants their child to stay safe.', 'Starts with par.'),
    ('CHILD', 'family', '🧒', 'Bachcha', 'A young boy or girl growing up.', 'Every child deserves kindness and good books.', 'Starts with ch.'),
    ('SON', 'family', '👦', 'Beta', 'A boy in relation to his mother and father.', 'The proud parents cheered for their son.', 'Sounds like sun.'),
    ('DAUGHTER', 'family', '👧', 'Beti', 'A girl in relation to her mother and father.', 'She is the kind daughter of our neighbor.', 'Silent gh in the middle.'),
    ('HUSBAND', 'family', '🤵', 'Shohar', 'A married man in a family.', 'The husband helped carry heavy grocery bags.', 'Hus + band.'),
    ('WIFE', 'family', '👰', 'Biwi', 'A married woman in a family.', 'His wife smiled and welcomed the guests.', 'Rhymes with life.'),
    ('GUEST', 'family', '🙋', 'Mehmaan', 'A visitor whom you welcome warmly to your home.', 'Offer fresh water to every guest at home.', 'Starts with gu.'),
    ('HELPER', 'family', '🙌', 'Madadgar', 'Someone who lends a hand to make work easier.', 'Be a cheerful helper in your classroom.', 'Help + er.'),
    ('NURSE', 'family', '👩\u200d⚕️', 'Nurse', 'A caring medical worker who helps patients feel better.', 'The gentle nurse put a bandage on my knee.', 'Starts with n.'),
    ('DENTIST', 'family', '🦷', 'Daanton ka Doctor', 'A tooth doctor who keeps your smile healthy and bright.', 'Visit the dentist twice a year for clean teeth.', 'Starts with dent.'),
    ('DRIVER', 'family', '🚌', 'Driver', 'A person who safely steers a bus, car, or truck.', 'Say thank you to the school bus driver.', 'Drive + r.'),
    ('FARMER', 'family', '🧑\u200d🌾', 'Kisan', 'A hard worker who grows grains, fruits, and vegetables.', 'The farmer waters green crops at sunrise.', 'Farm + er.'),
    ('BAKER', 'family', '🧑\u200d🍳', 'Nanbai / Baker', 'Someone who bakes fresh bread, rolls, and cakes.', 'The baker pulled warm bread from the oven.', 'Bake + r.'),
    ('COOK', 'family', '🍳', 'Bawarchi', 'A person who prepares tasty meals in a kitchen.', 'The camp cook made warm vegetable soup.', 'Has two o letters.'),
    ('TAILOR', 'family', '🪡', 'Darzi', 'A skilled worker who sews and fixes clothes.', 'The tailor stitched a new button on my coat.', 'Starts with tai.'),
    ('PAINTER', 'family', '🎨', 'Painter', 'An artist or worker who paints pictures or walls.', 'The painter mixed bright blue and yellow paint.', 'Paint + er.'),
    ('SINGER', 'family', '🎤', 'Gulu-kar / Singer', 'A person who makes music with a pleasant voice.', 'The singer performed a joyful morning song.', 'Sing + er.'),
    ('WRITER', 'family', '✍️', 'Musannif / Writer', 'A person who writes stories, poems, or books.', 'Every writer starts by learning simple words.', 'Silent w at the start.'),
    ('PLAYER', 'family', '🏅', 'Khiladi', 'Someone who takes part in a sport or word game.', 'Each player gets a fair turn to answer.', 'Play + er.'),
    ('STUDENT', 'family', '🎒', 'Talib-e-Ilm', 'A boy or girl who studies and learns at school.', 'An eager student asks thoughtful questions.', 'Starts with stu.'),
    ('LEADER', 'family', '🧭', 'Rehnuma / Leader', 'Someone who guides a group kindly and fairly.', 'A good leader listens to everyone on the team.', 'Lead + er.'),
    ('GUARD', 'family', '🛡️', 'Chaukidar', 'A person who watches over a building to keep it safe.', 'The school guard waves hello every morning.', 'Starts with gu.'),
    ('POSTMAN', 'family', '📬', 'Daakiya', 'A helper who delivers letters and parcels to homes.', 'The postman dropped a birthday card in our box.', 'Post + man.'),
    ('PILOT', 'family', '✈️', 'Pilot', 'A trained person who flies an airplane safely in the sky.', 'The airplane pilot welcomed everyone aboard.', 'Two syllables: pi-lot.'),
    ('SAILOR', 'family', '⛵', 'Mallah', 'A person who works on a boat or ship at sea.', 'The sailor watched the wind fill the white sails.', 'Sail + or.'),
    ('SOLDIER', 'family', '🎖️', 'Fauji / Sipahi', 'A brave person who serves to protect their country.', 'The soldier stood tall during the morning parade.', 'Starts with sol.'),
    ('POLICE', 'family', '🚓', 'Police', 'Officers who help keep neighborhoods safe and calm.', 'Ask a police officer if you ever get lost.', 'Ends with ice sound.'),
    ('JUDGE', 'family', '⚖️', 'Judge / Munsif', 'A fair person who decides rules in a court or contest.', 'The art contest judge praised every drawing.', 'Ends with dge.'),
    ('WORKER', 'family', '🛠️', 'Mazdoor / Worker', 'Anyone who does a helpful job with skill and care.', 'Every worker in our town helps build community.', 'Work + er.'),
    ('PARTNER', 'family', '🤜', 'Saathi', 'A teammate who works side by side with you.', 'Practice spelling words with a study partner.', 'Part + ner.'),
    ('TEAM', 'family', '🏆', 'Team', 'A group of people working together toward one goal.', 'Our reading team solved every puzzle together.', 'Has ea in the middle.'),
    ('CROWD', 'family', '👥', 'Bheed / Hujoom', 'A large group of people gathered in one place.', 'A cheerful crowd clapped after the school play.', 'Starts with cr.'),
    ('PERSON', 'family', '🧑', 'Shakhs / Insaan', 'One individual man, woman, or child.', 'Be polite to every person you meet today.', 'Per + son.'),
    ('PEOPLE', 'family', '🧑\u200d🤝\u200d🧑', 'Log', 'More than one person together in a place or group.', 'Kind people make the whole world brighter.', 'Starts with peo.'),
    ('HOST', 'family', '🫖', 'Mezban', 'The welcoming person who invites guests to a home or event.', 'Our host served warm tea and sweet biscuits.', 'Rhymes with most.'),
    ('BOOK', 'school', '📖', 'Kitab', 'Pages with words and pictures bound inside a cover.', 'Open your English book to page one.', 'Rhymes with look.'),
    ('PENCIL', 'school', '✏️', 'Pencil', 'A wooden tool with lead inside for writing and drawing.', 'I write neat letters with my yellow pencil.', 'Pen + cil.'),
    ('PAPER', 'school', '📄', 'Kaghaz', 'A thin flat sheet used for writing or drawing.', 'Fold the white paper into a sailboat.', 'Starts with pa.'),
    ('BAG', 'school', '🎒', 'Basta / Bag', 'A pack you carry on your back for school books.', 'Pack your notebook inside your school bag.', 'Rhymes with tag.'),
    ('DESK', 'school', '🏫', 'Desk', 'A student table in a classroom where you write.', 'Keep your crayons tidy on your desk.', 'Ends with sk.'),
    ('SCHOOL', 'school', '🏫', 'School', 'The place where children go to learn and make friends.', 'We walk to school happily each morning.', 'Starts with sch.'),
    ('CLASS', 'school', '🧑\u200d🎓', 'Jamaat / Class', 'A group of students learning together in one room.', 'Our class sang an English alphabet song.', 'Ends with double s.'),
    ('STORY', 'school', '📚', 'Kahani', 'A tale about characters and adventures to read or hear.', 'Tell me a fun story about a wise owl.', 'Starts with st.'),
    ('WRITE', 'school', '📝', 'Likhna', 'To put letters and words onto paper with a pen.', 'I can write my full name neatly.', 'Silent w before r.'),
    ('READ', 'school', '👓', 'Padhna', 'To look at printed words and understand their meaning.', 'We read five new English words every day.', 'Has ea in the middle.'),
    ('PEN', 'school', '🖊️', 'Qalam / Pen', 'A writing tool filled with ink.', 'Sign your drawing with a blue ink pen.', 'Rhymes with ten.'),
    ('ERASER', 'school', '🧽', 'Rubber / Eraser', 'A soft rubber block that rubs away pencil marks.', 'Use an eraser to fix a small mistake.', 'Starts with e.'),
    ('RULER', 'school', '📏', 'Scale / Ruler', 'A straight strip marked in numbers to measure length.', 'Draw a straight line using your plastic ruler.', 'Rul + er.'),
    ('CHALK', 'school', '🖍️', 'Chalk', 'A soft white stick used to write on a blackboard.', 'The teacher wrote new words with white chalk.', 'Has a silent l.'),
    ('BOARD', 'school', '🧑\u200d🏫', 'Takhta-e-Siyah / Board', 'The large flat wall panel where teachers write lessons.', 'Look up at the board to copy the spelling.', 'Has oa in the middle.'),
    ('CRAYON', 'school', '🖍️', 'Rangin Pencil', 'A colored wax stick used by kids for drawing.', 'Color the sunny sky with a blue crayon.', 'Starts with cr.'),
    ('GLUE', 'school', '🧴', 'Gond / Glue', 'A sticky liquid used to join paper shapes together.', 'Put a tiny drop of glue on the paper star.', 'Rhymes with blue.'),
    ('SCISSORS', 'school', '✂️', 'Qainchi', 'Two metal blades used carefully to cut paper.', 'Use safety scissors to cut out the triangle.', 'Starts with sc.'),
    ('NOTEBOOK', 'school', '📓', 'Copy / Notebook', 'A book of lined blank pages for writing notes.', "Write today's date inside your notebook.", 'Note + book.'),
    ('FOLDER', 'school', '📁', 'Folder', 'A folded cover that keeps loose school papers neat.', 'Slip your homework sheet inside the green folder.', 'Fold + er.'),
    ('PAGE', 'school', '📃', 'Safha / Page', 'One side of a sheet of paper inside a book.', 'Turn to the next page to see the picture.', 'Rhymes with cage.'),
    ('LINE', 'school', '➖', 'Lakeer / Line', 'A straight mark drawn across a page, or a row of words.', 'Write your words neatly on the top line.', 'Rhymes with fine.'),
    ('WORD', 'school', '🔤', 'Lafz', 'Letters put together that have a clear meaning.', 'Learn one new English word every morning.', 'Starts with w.'),
    ('LETTER', 'school', '🔠', 'Harf / Letter', 'A single character from A to Z, or a written note.', 'The letter A is the first letter of the alphabet.', 'Has double t.'),
    ('NUMBER', 'school', '🔢', 'Adad / Number', 'A symbol or word used for counting like one, two, three.', 'Write the number ten at the top of the sheet.', 'Num + ber.'),
    ('COUNT', 'school', '🧮', 'Ginna', 'To name numbers in order one by one.', 'Let us count all the apples in the basket.', 'Starts with c.'),
    ('ADD', 'school', '➕', 'Jama Karna', 'To put two amounts together to find the total.', 'If you add two and three, you get five.', 'Has double d.'),
    ('QUIZ', 'school', '❓', 'Imtehan / Quiz', 'A short fun check of what you have learned.', 'Our Friday spelling quiz was easy and fun.', 'Starts with qu.'),
    ('TEST', 'school', '📋', 'Test', 'Questions that show how well you know a lesson.', 'Study your words calmly before the spelling test.', 'Rhymes with best.'),
    ('GRADE', 'school', '⭐', 'Darja / Grade', 'Your school year level or a mark on your work.', 'She worked hard and got a great grade.', 'Starts with gr.'),
    ('LESSON', 'school', '📖', 'Sabaq', 'A short unit of learning taught in class.', "Today's English lesson is about daily words.", 'Has double s.'),
    ('HOMEWORK', 'school', '🏠', 'Home Work', 'Practice work you finish quietly at home after school.', 'Finish your reading homework before dinner.', 'Home + work.'),
    ('LIBRARY', 'school', '🏛️', 'Kutub-khana / Library', 'A quiet room full of books you can borrow and read.', 'We picked three picture books from the library.', 'Starts with lib.'),
    ('MAP', 'school', '🗺️', 'Naqsha', 'A flat drawing showing countries, oceans, and cities.', 'Find your home city on the classroom map.', 'Rhymes with cap.'),
    ('GLOBE', 'school', '🌍', 'Globe', 'A round ball model showing the whole planet Earth.', 'Spin the globe gently to see all the oceans.', 'Starts with gl.'),
    ('SCIENCE', 'school', '🔬', 'Science', 'Learning how plants, weather, animals, and the world work.', 'In science class we watched seeds sprout.', 'Starts with sc.'),
    ('ART', 'school', '🎨', 'Art / Fann', 'Drawing, painting, and making creative things by hand.', 'We painted colorful rainbows in art class.', 'Three letters: a-r-t.'),
    ('MUSIC', 'school', '🎵', 'Mausiqi / Music', 'Pleasant sounds made by singing or instruments.', 'Children clapped along to the happy music.', 'Starts with mu.'),
    ('MATH', 'school', '➗', 'Hisab / Math', 'Learning about numbers, counting, and shapes.', 'Counting coins helps us practice math.', 'Ends with th.'),
    ('HISTORY', 'school', '🏺', 'Tareekh / History', 'Stories of real people and events from long ago.', 'We read an interesting history story today.', 'Starts with his.'),
    ('SPELL', 'school', '🔡', 'Hijje Karna', 'To name or write the letters of a word in order.', 'Can you spell the word school aloud?', 'Has double l.'),
    ('STUDY', 'school', '📖', 'Padhai Karna', 'To spend calm time reading and learning a subject.', 'Find a quiet desk to study your vocabulary.', 'Starts with st.'),
    ('LEARN', 'school', '🌱', 'Seekhna', 'To gain new knowledge or a new skill.', 'Children learn fast when games are fun.', 'Contains ear inside.'),
    ('TEACH', 'school', '👩\u200d🏫', 'Padhana / Sikhana', 'To show or explain how to do or understand something.', 'Older brothers can teach younger kids new words.', 'Ends with ch.'),
    ('ANSWER', 'school', '💡', 'Jawab', 'What you say or write in reply to a question.', 'Raise your hand when you know the answer.', 'Silent w in the middle.'),
    ('QUESTION', 'school', '❔', 'Sawal', 'Something you ask when you want to learn or know more.', 'Ask a question whenever you feel curious.', 'Starts with qu.'),
    ('CHECK', 'school', '✅', 'Jaanch Karna', 'To look closely to make sure something is right.', 'Always check your spelling before turning it in.', 'Starts with ch.'),
    ('MARK', 'school', '🖍️', 'Nishan', 'A small line, dot, or score written on paper.', 'Put a neat check mark beside finished words.', 'Rhymes with park.'),
    ('PRIZE', 'school', '🏆', 'Inaam', 'A reward given for great effort or winning a game.', 'Every reader won a gold star prize today.', 'Starts with pr.'),
    ('RECESS', 'school', '🛝', 'Tafreeh / Break', 'A happy break time at school to play outside.', 'Friends raced on the swings during recess.', 'Two syllables: re-cess.'),
    ('WALK', 'actions', '🚶', 'Chalna', 'To move forward slowly on foot, step by step.', 'Let us walk safely on the sidewalk.', 'Silent l; rhymes with talk.'),
    ('RUN', 'actions', '🏃', 'Daudna', 'To move fast across the ground using your legs.', 'Children run happily across the sunny field.', 'Rhymes with sun.'),
    ('SLEEP', 'actions', '😴', 'Sona', 'To close your eyes and rest at night.', 'Good sleep keeps your mind fresh and bright.', 'Has double e.'),
    ('EAT', 'actions', '🍽️', 'Khana', 'To chew and swallow healthy food.', 'Wash your hands before you eat breakfast.', 'Rhymes with seat.'),
    ('DRINK', 'actions', '🥤', 'Peena', 'To swallow water, milk, or juice when thirsty.', 'Drink plenty of clean water every day.', 'Starts with dr.'),
    ('SMILE', 'actions', '😊', 'Muskurana', 'To curve your lips happily when you feel glad.', 'A warm smile makes new friends feel welcome.', 'Ends with mile.'),
    ('HELP', 'actions', '🤲', 'Madad Karna', "To make someone else's work easier through kindness.", 'I help my parents set the dinner table.', 'Ends with lp.'),
    ('SHARE', 'actions', '🎁', 'Bantna', 'To let someone else enjoy part of what you have.', 'Good friends share crayons in art class.', 'Starts with sh.'),
    ('CLEAN', 'actions', '🧹', 'Saaf Karna', 'To wash or tidy away dirt and clutter.', 'Let us clean our room after playtime.', 'Starts with cl.'),
    ('PLAY', 'actions', '⚽', 'Khelna', 'To enjoy games, toys, or time with friends.', 'We play English word games every evening.', 'Rhymes with day.'),
    ('JUMP', 'actions', '🦘', 'Koodna', 'To push off the ground with both feet into the air.', 'Can you jump over the painted line?', 'Starts with j.'),
    ('HOP', 'actions', '🐇', 'Uchalna', 'To spring lightly on one foot or like a rabbit.', 'Little frogs hop from stone to stone.', 'Rhymes with top.'),
    ('SKIP', 'actions', '🪢', 'Rassi Koodna / Uchalna', 'To step and hop lightly from foot to foot.', 'Girls skip happily along the garden path.', 'Starts with sk.'),
    ('CLIMB', 'actions', '🧗', 'Chadhna', 'To go up a ladder, hill, or tree using hands and feet.', 'Squirrels climb quickly up tall oak trees.', 'Silent b at the end.'),
    ('SWIM', 'actions', '🏊', 'Tairna', 'To move through water using your arms and legs.', 'Ducks swim smoothly across the calm pond.', 'Starts with sw.'),
    ('DANCE', 'actions', '💃', 'Naachna', 'To move your body happily in rhythm with music.', 'Children dance when the cheerful song plays.', 'Ends with nce.'),
    ('SING', 'actions', '🎶', 'Gaana', 'To make musical words and tunes with your voice.', 'Birds sing sweet songs in the morning.', 'Rhymes with ring.'),
    ('LAUGH', 'actions', '😂', 'Hansna', 'To make happy sounds when something is funny.', 'Funny jokes make everyone laugh together.', 'Gh sounds like f.'),
    ('CRY', 'actions', '😢', 'Rona', 'To shed tears when feeling sad or hurt.', 'Do not cry, your friend will help you.', 'Rhymes with try.'),
    ('SHOUT', 'actions', '📣', 'Chilana', 'To call out in a very loud voice.', 'Please use a calm voice and do not shout indoors.', 'Starts with sh.'),
    ('WHISPER', 'actions', '🤫', 'Sargoshi Karna', 'To speak very softly so only someone nearby hears.', 'We whisper quietly inside the school library.', 'Starts with wh.'),
    ('TALK', 'actions', '🗣️', 'Baat Karna', 'To speak words aloud with another person.', 'Take turns when you talk with your friends.', 'Silent l.'),
    ('LISTEN', 'actions', '👂', 'Sunna', 'To pay close attention with your ears.', 'Listen carefully to how the word sounds.', 'Silent t in the middle.'),
    ('LOOK', 'actions', '👀', 'Dekhna', 'To turn your eyes toward something to see it.', 'Look both ways before crossing the road.', 'Has double o.'),
    ('WATCH', 'actions', '📺', 'Ghaur se Dekhna', 'To look steadily at something moving or happening.', 'Let us watch the colorful butterflies fly.', 'Starts with w.'),
    ('SEE', 'actions', '👁️', 'Nazar Aana', 'To notice something using your eyes.', 'I can see a bright rainbow outside!', 'Has double e.'),
    ('HEAR', 'actions', '🎧', 'Awaaz Sunna', 'To notice a sound through your ears.', 'Can you hear the little birds singing?', 'H + ear.'),
    ('SMELL', 'actions', '👃', 'Soonghna', 'To notice a scent through your nose.', 'Stop and smell the sweet pink flowers.', 'Has double l.'),
    ('TASTE', 'actions', '😋', 'Chakhna', 'To notice flavor with your tongue when eating.', 'Taste this sweet ripe mango slice.', 'Starts with ta.'),
    ('TOUCH', 'actions', '🤚', 'Chhoona', 'To feel something gently with your fingers or hand.', 'Never touch a hot stove in the kitchen.', 'Starts with tou.'),
    ('OPEN', 'actions', '📂', 'Kholna', 'To move a door, lid, or book so it is not shut.', 'Please open the window for fresh air.', 'Two syllables: o-pen.'),
    ('CLOSE', 'actions', '🚪', 'Band Karna', 'To shut a door, book, or container.', 'Remember to close the fridge door gently.', 'Starts with cl.'),
    ('PUSH', 'actions', '✋', 'Dhakka Dena', 'To press against something to move it forward.', 'Push the shopping cart slowly down the aisle.', 'Ends with sh.'),
    ('PULL', 'actions', '🪢', 'Kheenchna', 'To tug something closer toward yourself.', 'Pull the red wagon gently behind you.', 'Has double l.'),
    ('LIFT', 'actions', '🏋️', 'Uthana', 'To raise something up off the floor or table.', 'Help me lift this heavy box of books.', 'Rhymes with gift.'),
    ('DROP', 'actions', '⬇️', 'Girana', 'To let something fall down from your hands.', 'Be careful not to drop the glass cup.', 'Starts with dr.'),
    ('CATCH', 'actions', '🧤', 'Pakadna', 'To grab something moving through the air.', 'Put both hands out to catch the soft ball.', 'Ends with tch.'),
    ('THROW', 'actions', '⚾', 'Phenkna', 'To toss something through the air with your arm.', 'Throw the paper ball into the recycling bin.', 'Starts with thr.'),
    ('KICK', 'actions', '🦵', 'Laat Marna', 'To strike a ball forward with your foot.', 'Kick the soccer ball gently toward the goal.', 'Ends with ck.'),
    ('HIT', 'actions', '🏏', 'Marna / Takrana', 'To tap or strike a ball with a bat or hand.', 'Use the wooden bat to hit the tennis ball.', 'Rhymes with sit.'),
    ('WASH', 'actions', '🧼', 'Dhona', 'To clean something using water and soap.', 'Wash your fruits well before eating them.', 'Ends with sh.'),
    ('DRY', 'actions', '🌬️', 'Sukhana', 'To wipe away water until no wetness remains.', 'Use a towel to dry the clean plates.', 'Rhymes with fly.'),
    ('FOLD', 'actions', '👕', 'Teh Karna', 'To bend paper or clothes neatly into halves.', 'Help fold the clean laundry after school.', 'Rhymes with gold.'),
    ('BAKE', 'actions', '🥐', 'Bake Karna', 'To cook bread, cookies, or cake inside a warm oven.', 'We bake chocolate cookies on weekends.', 'Rhymes with cake.'),
    ('CUT', 'actions', '✂️', 'Kaatna', 'To divide paper or fruit into pieces.', 'Adults cut fresh carrots for the soup.', 'Rhymes with nut.'),
    ('POUR', 'actions', '🫗', 'Undelna', 'To tip a jug so water or milk flows into a cup.', 'Pour cold milk carefully into your bowl.', 'Starts with p.'),
    ('MIX', 'actions', '🥣', 'Milana', 'To stir two or more things together until blended.', 'Mix yellow and blue paint to make green.', 'Three letters: m-i-x.'),
    ('WAIT', 'actions', '⏳', 'Intizar Karna', 'To stay patiently until your turn or time comes.', 'Wait calmly in line for the water fountain.', 'Has ai in the middle.'),
    ('START', 'actions', '▶️', 'Shuru Karna', 'To begin doing an activity or game.', 'Let us start our reading round now!', 'Starts with st.'),
    ('STOP', 'actions', '🛑', 'Rukna', 'To finish moving or wait at a red light.', 'Always stop at the red traffic light.', 'Rhymes with top.'),
    ('HAND', 'body', '✋', 'Haath', 'The end of your arm with five fingers for holding things.', 'Raise your hand when you know the word.', 'Rhymes with sand.'),
    ('EYE', 'body', '👁️', 'Aankh', 'The part of your face that lets you see.', 'Keep your eye on the bouncing ball.', 'E-y-e.'),
    ('EAR', 'body', '👂', 'Kaan', 'The part on the side of your head that hears sounds.', 'Listen closely with your ear.', 'Inside hear.'),
    ('NOSE', 'body', '👃', 'Naak', 'The part of your face that smells scents and breathes.', 'Smell the fresh jasmine with your nose.', 'Rhymes with rose.'),
    ('MOUTH', 'body', '👄', 'Munh', 'The opening in your face used to eat and speak.', 'Cover your mouth politely when you sneeze.', 'Ends with th.'),
    ('HEART', 'body', '❤️', 'Dil', 'The muscle inside your chest that pumps blood.', 'Your heart beats faster when you run.', 'Has ear inside.'),
    ('FOOT', 'body', '🦶', 'Paon', 'The bottom part of your leg that stands on the ground.', 'Put your right foot inside the shoe.', 'Has double o.'),
    ('HAIR', 'body', '💇', 'Baal', 'The soft strands growing on top of your head.', 'Brush your hair neatly before school.', 'Rhymes with chair.'),
    ('FACE', 'body', '🙂', 'Chehra', 'The front of your head with eyes, nose, and mouth.', 'Wash your face with cool fresh water.', 'Rhymes with race.'),
    ('TEETH', 'body', '🦷', 'Daant', 'The hard white row in your mouth for chewing food.', 'Brush your teeth morning and bedtime.', 'Has double e.'),
    ('HEAD', 'body', '🗣️', 'Sar', 'The top part of your body that holds your brain.', 'Wear a safety helmet on your head when biking.', 'Rhymes with bread.'),
    ('NECK', 'body', '🧣', 'Gardan', 'The part of your body joining your head to your shoulders.', 'Wrap a warm scarf around your neck.', 'Ends with ck.'),
    ('SHOULDER', 'body', '🤷', 'Kandha', 'The joint between your neck and upper arm.', 'Carry your backpack strap over your shoulder.', 'Starts with sh.'),
    ('ARM', 'body', '💪', 'Bazu', 'The limb connecting your shoulder to your hand.', 'Stretch your arm up high to reach.', 'Three letters: a-r-m.'),
    ('ELBOW', 'body', '💪', 'Kohni', 'The middle joint where your arm bends.', 'Bend your elbow to wave hello.', 'El + bow.'),
    ('WRIST', 'body', '⌚', 'Kalai', 'The narrow joint between your forearm and hand.', 'Wear your little watch around your wrist.', 'Silent w at the start.'),
    ('FINGER', 'body', '☝️', 'Ungli', 'One of the five movable parts at the end of your hand.', 'Point with your finger to the picture.', 'Fin + ger.'),
    ('THUMB', 'body', '👍', 'Angootha', 'The short thick finger on the side of your hand.', 'Give a thumbs up with your thumb for good work!', 'Silent b at the end.'),
    ('NAIL', 'body', '💅', 'Nakhun', 'The smooth hard cover at the tip of each finger.', 'Keep every nail clean and trimmed neatly.', 'Rhymes with tail.'),
    ('CHEST', 'body', '🫁', 'Seena', 'The front upper part of your body between neck and tummy.', 'Take a deep breath into your chest.', 'Starts with ch.'),
    ('BACK', 'body', '🧍', 'Peeth / Kamar', 'The rear part of your body from neck to waist.', 'Sit with a straight back while reading.', 'Ends with ck.'),
    ('STOMACH', 'body', '🍽️', 'Pait', 'The belly inside where digested food goes.', 'Healthy food fills your stomach with energy.', 'Starts with stom.'),
    ('WAIST', 'body', '👖', 'Kamar', 'The narrow middle part of your body above the hips.', 'Fasten the belt around your waist.', 'Sounds like waste.'),
    ('LEG', 'body', '🦵', 'Taang', 'One of the two limbs you stand and walk on.', 'Stretch each leg before you start running.', 'Rhymes with egg.'),
    ('KNEE', 'body', '🦵', 'Ghutna', 'The middle joint where your leg bends.', 'Wear knee pads when skating so you protect your knee.', 'Silent k at the start.'),
    ('ANKLE', 'body', '🧦', 'Takhna', 'The joint connecting your lower leg to your foot.', 'Pull your sock up above your ankle.', 'Starts with ank.'),
    ('TOE', 'body', '🦶', 'Paon ki Ungli', 'One of the five small parts at the front of your foot.', 'Wiggle your big toe inside your warm sock.', 'Rhymes with go.'),
    ('SKIN', 'body', '🤲', 'Jild / Skin', 'The soft outer covering over your whole body.', 'Sunscreen protects your skin on sunny days.', 'Starts with sk.'),
    ('BONE', 'body', '🦴', 'Haddi', 'A hard white part inside your body that supports you.', 'Milk helps every bone grow strong.', 'Rhymes with cone.'),
    ('BLOOD', 'body', '🩸', 'Khoon', 'The red liquid flowing inside veins to carry oxygen.', 'A tiny bandage covers a scratch so blood stops.', 'Has double o.'),
    ('BRAIN', 'body', '🧠', 'Dimagh', 'The organ inside your head that thinks, remembers, and learns.', 'Reading stories keeps your brain sharp!', 'Starts with br.'),
    ('TONGUE', 'body', '👅', 'Zaban', 'The soft muscle in your mouth that helps you taste and talk.', 'Your tongue tastes sweet honey and sour lemon.', 'Starts with ton.'),
    ('LIP', 'body', '👄', 'Honth', 'The soft edge around the opening of your mouth.', 'Put balm on a dry lip in winter.', 'Rhymes with sip.'),
    ('CHEEK', 'body', '😊', 'Gaal', 'The soft side of your face below each eye.', 'Grandma gave a gentle kiss on my cheek.', 'Has double e.'),
    ('CHIN', 'body', '🙂', 'Thodi', 'The bottom front part of your face below your mouth.', 'Rest your chin on your hand while thinking.', 'Rhymes with win.'),
    ('BROW', 'body', '🤨', 'Bhaven / Peshani', 'The line of hair above each eye, or your forehead.', 'Wipe cool sweat off your brow after running.', 'Rhymes with now.'),
    ('VOICE', 'body', '🎙️', 'Awaaz', 'The sound you make when you speak or sing.', 'Use a polite, friendly voice with classmates.', 'Starts with v.'),
    ('BREATH', 'body', '💨', 'Saans', 'The air you pull into and blow out of your lungs.', 'Take one calm deep breath before answering.', 'Ends with th.'),
    ('TEAR', 'body', '💧', 'Aansoo', 'A tiny drop of salty water from your eye when crying.', 'Wipe away that tear and let us smile.', 'Starts with t.'),
    ('SWEAT', 'body', '💦', 'Paseena', 'Cool moisture on your skin when you work or play hard.', 'Drink water when you sweat in hot weather.', 'Starts with sw.'),
    ('SLEEPY', 'body', '🥱', 'Neend Aana', 'Feeling ready to close your eyes and take a nap.', 'Yawning means your body feels sleepy.', 'Sleep + y.'),
    ('HUNGRY', 'body', '😋', 'Bhooka', 'Wanting something good to eat because your tummy is empty.', 'I feel hungry right after soccer practice.', 'Starts with hun.'),
    ('THIRSTY', 'body', '🥤', 'Pyasa', 'Wanting a cool drink of water.', 'Playtime in the sun makes children thirsty.', 'Starts with th.'),
    ('HEALTHY', 'body', '🥗', 'Sehatmand', 'Feeling strong, active, and free from sickness.', 'Fruits and sleep keep our bodies healthy.', 'Health + y.'),
    ('STRONG', 'body', '💪', 'Mazboot', 'Having plenty of power and energy in your muscles.', 'Exercise every day to grow strong.', 'Starts with str.'),
    ('TIRED', 'body', '😮\u200d💨', 'Thaka Hua', 'Needing rest after lots of running or studying.', 'Sit down and rest whenever you feel tired.', 'Starts with ti.'),
    ('HAPPY', 'body', '😄', 'Khush', 'Feeling cheerful, joyful, and full of smiles.', 'Sunny mornings make me feel very happy!', 'Has double p.'),
    ('BRAVE', 'body', '🦁', 'Bahadur', 'Ready to try something new without letting fear stop you.', 'Be brave and read the new word aloud!', 'Rhymes with save.'),
    ('KIND', 'body', '💖', 'Meharban', 'Gentle, helpful, and caring toward people and animals.', 'Use kind words with everyone around you.', 'Rhymes with find.'),
    ('CALM', 'body', '🕊️', 'Pur-sukoon', 'Peaceful, relaxed, and not rushed or worried.', 'Stay calm and take your time with each puzzle.', 'Silent l.'),
    ('APPLE', 'food', '🍎', 'Seb', 'A sweet crunchy fruit that is red, green, or yellow.', 'I pack a crisp red apple for lunch.', 'Has double p.'),
    ('BANANA', 'food', '🍌', 'Kela', 'A long yellow fruit that you peel before eating.', 'Monkeys love to eat a ripe yellow banana.', 'Three a letters.'),
    ('BREAD', 'food', '🍞', 'Double Roti', 'A warm baked food used for sandwiches and toast.', 'Dad slices fresh bread for morning toast.', 'Starts with br.'),
    ('MILK', 'food', '🥛', 'Doodh', 'A creamy white drink that keeps bones strong.', 'I pour a cold glass of milk with cookies.', 'Ends with lk.'),
    ('WATER', 'food', '💧', 'Paani', 'The clear fresh liquid we drink every day.', 'Always carry a bottle of clean water.', 'Wa + ter.'),
    ('RICE', 'food', '🍚', 'Chawal', 'Tiny white or brown grains cooked in warm meals.', 'We ate steamed rice and vegetables for dinner.', 'Rhymes with nice.'),
    ('EGG', 'food', '🥚', 'Anda', 'An oval breakfast food inside a white or brown shell.', 'Mom cooked a soft egg for breakfast.', 'Ends with double g.'),
    ('ORANGE', 'food', '🍊', 'Malta / Narangi', 'A juicy round citrus fruit named after its color.', 'We squeeze fresh orange juice every morning.', 'Starts with O.'),
    ('PLATE', 'food', '🍽️', 'Plate / Thali', 'A flat round dish that holds your meal.', 'Put the warm pancakes on your plate.', 'Rhymes with late.'),
    ('CAKE', 'food', '🎂', 'Cake', 'A sweet baked dessert often shared on birthdays.', 'Everyone sang before cutting the birthday cake.', 'Rhymes with bake.'),
    ('MANGO', 'food', '🥭', 'Aam', 'A sweet golden tropical fruit loved in summer.', 'Juicy yellow mango slices taste wonderful!', 'Man + go.'),
    ('GRAPE', 'food', '🍇', 'Angoor', 'A small round purple or green fruit growing in bunches.', 'Each sweet grape pops when you bite it.', 'Starts with gr.'),
    ('PEAR', 'food', '🍐', 'Nashpati', 'A sweet green fruit shaped like a little bell.', 'She took a bite of a juicy green pear.', 'Rhymes with bear.'),
    ('MELON', 'food', '🍈', 'Kharbooja', 'A large sweet juicy fruit with smooth or netted skin.', 'Cold melon slices taste refreshing in July.', 'Mel + on.'),
    ('BERRY', 'food', '🫐', 'Berry', 'A tiny juicy fruit like a strawberry or blueberry.', 'Add one sweet berry on top of the yogurt.', 'Has double r.'),
    ('PEACH', 'food', '🍑', 'Aadu', 'A soft fuzzy orange-pink fruit with sweet juice.', 'Bite gently into a ripe summer peach.', 'Starts with p.'),
    ('PLUM', 'food', '🍑', 'Aloo Bukhara', 'A smooth purple or red fruit with a pit inside.', 'This dark purple plum is sweet and soft.', 'Starts with pl.'),
    ('LEMON', 'food', '🍋', 'Leemu', 'A bright yellow sour fruit used for lemonade.', 'Squeeze fresh lemon into cool water with honey.', 'Lem + on.'),
    ('CHERRY', 'food', '🍒', 'Cherry', 'A tiny bright red fruit that grows in pairs.', 'A sweet red cherry sat on top of the ice cream.', 'Has double r.'),
    ('COCONUT', 'food', '🥥', 'Nariyal', 'A big brown shell fruit with sweet water inside.', 'We sipped fresh coconut water on the beach.', 'Coco + nut.'),
    ('CARROT', 'food', '🥕', 'Gajar', 'A crunchy orange vegetable that grows underground.', 'Rabbits love eating a fresh orange carrot.', 'Has double r.'),
    ('POTATO', 'food', '🥔', 'Aloo', 'A brown-skinned vegetable used to mash, boil, or bake.', 'Mom baked a warm potato for dinner.', 'Po + ta + to.'),
    ('TOMATO', 'food', '🍅', 'Tamatar', 'A shiny red juicy vegetable used in salads and sauces.', 'Slice a ripe red tomato for your sandwich.', 'Rhymes with potato.'),
    ('ONION', 'food', '🧅', 'Pyaz', 'A layered bulb vegetable used for cooking tasty food.', 'Chopped onion makes warm soup smell delicious.', 'Starts with on.'),
    ('PEAS', 'food', '\U0001fadb', 'Matar', 'Tiny round green seeds growing inside a pod.', 'Sweet green peas rolled across the plate.', 'Sounds like P + s.'),
    ('CORN', 'food', '🌽', 'Makki / Bhutta', 'Sweet yellow kernels growing on a cob.', 'We grilled sweet yellow corn at the picnic.', 'Rhymes with horn.'),
    ('BEANS', 'food', '🫘', 'Phaliyan / Lobia', 'Healthy seeds or green pods cooked in stews and rice.', 'Warm beans give us energy to play.', 'Has ea in the middle.'),
    ('CABBAGE', 'food', '🥬', 'Band Gobhi', 'A round leafy green vegetable used in salads.', 'Shred crisp cabbage for a fresh slaw.', 'Has double b.'),
    ('SPINACH', 'food', '🥬', 'Palak', 'Dark green leaves packed with healthy vitamins.', 'Eating green spinach helps kids grow strong.', 'Starts with sp.'),
    ('GARLIC', 'food', '🧄', 'Lehsan', 'A small white bulb with strong flavor used in cooking.', 'A pinch of garlic makes pasta sauce tasty.', 'Gar + lic.'),
    ('BUTTER', 'food', '🧈', 'Makkhan', 'A creamy yellow spread made from milk.', 'Spread soft butter on warm morning toast.', 'Has double t.'),
    ('CHEESE', 'food', '🧀', 'Paneer / Cheese', 'A tasty yellow or white food made from milk.', 'Put a slice of cheese inside your sandwich.', 'Has double e.'),
    ('YOGURT', 'food', '🥣', 'Dahi', 'A cool, smooth, creamy dairy food eaten with a spoon.', 'Cool yogurt with fruit makes a healthy snack.', 'Starts with yo.'),
    ('HONEY', 'food', '🍯', 'Shahad', 'A golden sweet liquid made by busy bees.', 'Drizzle sweet honey over warm oatmeal.', 'Starts with h.'),
    ('SUGAR', 'food', '🍬', 'Cheeni', 'Tiny sweet white crystals used in baking.', 'Add just a tiny spoon of sugar to the lemonade.', 'Starts with su.'),
    ('SALT', 'food', '🧂', 'Namak', 'A tiny white seasoning that brings out flavor in food.', 'Sprinkle a pinch of salt into the vegetable soup.', 'Starts with sa.'),
    ('JAM', 'food', '🍓', 'Murabba / Jam', 'A sweet fruit spread put on bread and toast.', 'Strawberry jam tastes great on warm bread.', 'Rhymes with ham.'),
    ('SOUP', 'food', '🍲', 'Shorba / Soup', 'A warm liquid meal made with vegetables or broth.', 'Sip warm chicken soup on a rainy day.', 'Starts with s.'),
    ('SALAD', 'food', '🥗', 'Salad', 'A fresh bowl of crisp raw vegetables or fruit.', 'We tossed a colorful salad with lettuce and tomato.', 'Sal + ad.'),
    ('PASTA', 'food', '🍝', 'Pasta', 'Noodles shaped into spirals, tubes, or ribbons.', 'Kids love warm pasta with tomato sauce.', 'Pas + ta.'),
    ('PIZZA', 'food', '🍕', 'Pizza', 'Baked flat bread topped with sauce and melted cheese.', 'We shared a hot cheese pizza on Friday.', 'Has double z.'),
    ('SANDWICH', 'food', '🥪', 'Sandwich', 'Filling tucked neatly between two slices of bread.', 'Pack a cheese sandwich in your lunchbox.', 'Sand + wich.'),
    ('COOKIE', 'food', '🍪', 'Cookie / Biscuit', 'A small sweet baked circle treat.', 'Have one crunchy cookie with your glass of milk.', 'Has double o.'),
    ('BISCUIT', 'food', '🍘', 'Biscuit', 'A crisp baked snack eaten with morning tea.', 'Dip a crisp biscuit into warm tea.', 'Silent u after g/c.'),
    ('JUICE', 'food', '🧃', 'Juice / Ras', 'Sweet natural drink squeezed from fresh fruit.', 'Drink a cold glass of fresh apple juice.', 'Starts with j.'),
    ('TEA', 'food', '🍵', 'Chai', 'A warm drink made by steeping leaves in hot water.', 'Grandpa enjoys a warm cup of morning tea.', 'Sounds like letter T.'),
    ('COFFEE', 'food', '☕', 'Coffee', 'A dark roasted warm drink enjoyed by grown-ups.', 'Dad drinks one hot cup of coffee at breakfast.', 'Double f, double e.'),
    ('BOWL', 'food', '🥣', 'Pyala / Bowl', 'A deep round dish used for soup, rice, or cereal.', 'Fill the blue bowl with oatmeal and berries.', 'Starts with b.'),
    ('FORK', 'food', '🍴', 'Kanta / Fork', 'A utensil with prongs used to pick up food.', 'Use your fork neatly to eat pasta.', 'Rhymes with cork.'),
    ('KNIFE', 'food', '🔪', 'Chhuri', 'A kitchen tool used carefully by grown-ups to slice food.', 'Ask an adult to use the butter knife safely.', 'Silent k at start.'),
    ('CAT', 'animals', '🐱', 'Billi', 'A small furry pet that purrs and says meow.', 'The happy cat naps on a warm rug.', 'Rhymes with hat.'),
    ('DOG', 'animals', '🐶', 'Kutta', 'A loyal pet that wags its tail and barks.', 'My dog likes to fetch the red ball.', 'Starts with D.'),
    ('BIRD', 'animals', '🐦', 'Parinda', 'An animal with feathers and wings that flies.', 'A blue bird sings in the tall tree.', 'Has ir in middle.'),
    ('FISH', 'animals', '🐟', 'Machhli', 'An animal with fins and scales that swims underwater.', 'Three silver fish swim in the clear stream.', 'Ends with sh.'),
    ('DUCK', 'animals', '🦆', 'Batakh', 'A water bird that paddles and says quack.', 'The yellow duck splashes in the pond.', 'Ends with ck.'),
    ('FROG', 'animals', '🐸', 'Mendak', 'A small green jumper that lives near water.', 'A green frog hops onto a lily pad.', 'Starts with fr.'),
    ('LION', 'animals', '🦁', 'Sher', 'A big wild cat with a golden mane that roars.', 'The lion rests under the shady tree.', 'L-i-o-n.'),
    ('COW', 'animals', '🐄', 'Gaaye', 'A gentle farm animal that gives us fresh milk.', 'The spotted cow grazes in the green field.', 'Rhymes with how.'),
    ('HORSE', 'animals', '🐴', 'Ghoda', 'A strong fast animal with a flowing mane.', 'The brown horse gallops across the meadow.', 'Starts with h.'),
    ('RABBIT', 'animals', '🐇', 'Khargosh', 'A soft hopping animal with two long ears.', 'A white rabbit nibbled on a crunchy carrot.', 'Has double b.'),
    ('GOAT', 'animals', '🐐', 'Bakri', 'A sure-footed farm animal with short horns.', 'The little goat climbed up the grassy hill.', 'Rhymes with boat.'),
    ('SHEEP', 'animals', '🐑', 'Bhed', 'A woolly farm animal that says baa.', 'Fluffy white sheep rest together in the field.', 'Has double e.'),
    ('HEN', 'animals', '🐔', 'Murghi', 'A farm bird that lays eggs every morning.', 'The brown hen sat on her cozy nest.', 'Rhymes with pen.'),
    ('ROOSTER', 'animals', '🐓', 'Murgha', 'A male farm bird that crows at sunrise.', 'The rooster wakes the farm early each morning.', 'Has double o.'),
    ('CHICK', 'animals', '🐥', 'Chooza', 'A tiny fluffy yellow baby bird.', 'A soft little chick cheeped beside the hen.', 'Starts with ch.'),
    ('PIG', 'animals', '🐷', 'Suwar', 'A pink farm animal with a curly tail.', 'The mud-loving pig rolled in the farmyard.', 'Rhymes with big.'),
    ('DONKEY', 'animals', '\U0001facf', 'Gadha', 'A sturdy farm animal with long ears that carries loads.', 'The patient donkey carried baskets up the path.', 'Don + key.'),
    ('CAMEL', 'animals', '🐪', 'Oont', 'A tall desert animal with a hump on its back.', 'The camel walked calmly across the golden sand.', 'Cam + el.'),
    ('DEER', 'animals', '🦌', 'Hiran', 'A graceful forest animal with fast slender legs.', 'A shy spotted deer drank from the stream.', 'Has double e.'),
    ('BEAR', 'animals', '🐻', 'Reechh / Bhalu', 'A big furry woodland animal that loves berries and honey.', 'The brown bear walked slowly through the woods.', 'Rhymes with pear.'),
    ('WOLF', 'animals', '🐺', 'Bhediya', 'A wild gray dog-like animal that howls at night.', 'A lone wolf howled toward the silver moon.', 'Starts with w.'),
    ('FOX', 'animals', '🦊', 'Lomdi', 'A clever reddish animal with a bushy tail.', 'The quick red fox leaped over the log.', 'Rhymes with box.'),
    ('TIGER', 'animals', '🐯', 'Cheetah / Tiger', 'A large orange wild cat with dark black stripes.', 'The striped tiger walked quietly through tall grass.', 'Ti + ger.'),
    ('ELEPHANT', 'animals', '🐘', 'Haathi', 'The largest land animal with a long trunk and big ears.', 'The friendly elephant sprayed cool water with its trunk.', 'Ph sounds like f.'),
    ('MONKEY', 'animals', '🐒', 'Bandar', 'A playful climbing animal with a long tail.', 'A cheeky monkey swung between tree branches.', 'Mon + key.'),
    ('GIRAFFE', 'animals', '🦒', 'Zirafa', 'The tallest animal with a very long spotted neck.', 'The giraffe ate green leaves at the top of the tree.', 'Has double f.'),
    ('ZEBRA', 'animals', '🦓', 'Zebra', 'A wild African horse covered in black and white stripes.', 'Every zebra has its own special stripe pattern.', 'Starts with Z.'),
    ('KANGAROO', 'animals', '🦘', 'Kangaroo', 'An Australian animal that hops and carries babies in a pouch.', 'The kangaroo leaped high across the dry bush.', 'Ends with double o.'),
    ('PANDA', 'animals', '🐼', 'Panda', 'A gentle black-and-white bear that loves eating bamboo.', 'The giant panda munched green bamboo leaves.', 'Pan + da.'),
    ('KOALA', 'animals', '🐨', 'Koala', 'A soft gray tree-dweller from Australia.', 'A sleepy koala hugged the eucalyptus branch.', 'Ko + a + la.'),
    ('EAGLE', 'animals', '🦅', 'Uqaab / Baaz', 'A large strong bird that soars high in the sky.', 'The golden eagle glided above the mountains.', 'Starts with ea.'),
    ('OWL', 'animals', '🦉', 'Ullu', 'A wise night bird with large round eyes.', 'The little brown owl perched on an oak branch.', 'Three letters: o-w-l.'),
    ('PARROT', 'animals', '🦜', 'Tota', 'A bright colorful bird that can copy spoken words.', 'The green parrot repeated hello cheerfully!', 'Has double r.'),
    ('CROW', 'animals', '🐦\u200d⬛', 'Kauwa', 'A smart shiny black bird that says caw.', 'A black crow perched on the wooden fence.', 'Rhymes with grow.'),
    ('PIGEON', 'animals', '🕊️', 'Kabootar', 'A gentle gray or white city bird.', 'A white pigeon fluttered across the sunny park.', 'Starts with pi.'),
    ('SWAN', 'animals', '🦢', 'Hans', 'A graceful white water bird with a long curved neck.', 'The white swan glided silently over the lake.', 'Starts with sw.'),
    ('TURTLE', 'animals', '🐢', 'Kachhua', 'A slow reptile that carries a hard shell on its back.', 'The little green turtle crawled slowly to the pond.', 'Tur + tle.'),
    ('SNAKE', 'animals', '🐍', 'Saanp', 'A long legless reptile that slithers smoothly.', 'A harmless green snake slid through the garden grass.', 'Rhymes with cake.'),
    ('LIZARD', 'animals', '🦎', 'Chhipkali', 'A small four-legged reptile that warms in the sun.', 'A tiny brown lizard rested on a warm rock.', 'Liz + ard.'),
    ('WHALE', 'animals', '🐳', 'Whale Machhli', 'The biggest ocean animal that breathes air at the surface.', 'A huge blue whale splashed its giant tail.', 'Starts with wh.'),
    ('DOLPHIN', 'animals', '🐬', 'Dolphin', 'A smart playful sea animal that leaps over waves.', 'The friendly dolphin jumped happily above the sea.', 'Ph sounds like f.'),
    ('SHARK', 'animals', '🦈', 'Shark', 'A fast ocean fish with sharp fins.', 'A gray shark swam swiftly through deep water.', 'Rhymes with park.'),
    ('CRAB', 'animals', '🦀', 'Kekda', 'A sea animal with a shell and two claws that walks sideways.', 'A red crab scuttled across the wet beach sand.', 'Starts with cr.'),
    ('OCTOPUS', 'animals', '🐙', 'Octopus', 'A clever sea creature with eight soft arms.', 'The octopus waved all eight arms underwater.', 'Octo means eight.'),
    ('BEE', 'animals', '🐝', 'Shahad ki Makkhi', 'A buzzing yellow-and-black insect that makes sweet honey.', 'A busy bee landed gently on the flower.', 'Has double e.'),
    ('ANT', 'animals', '🐜', 'Cheenti', 'A tiny hard-working insect that carries crumbs.', 'One tiny ant carried a crumb back home.', 'Three letters: a-n-t.'),
    ('BUTTERFLY', 'animals', '🦋', 'Titli', 'An insect with two colorful patterned wings.', 'A bright orange butterfly fluttered over the roses.', 'Butter + fly.'),
    ('SPIDER', 'animals', '🕷️', 'Makdi', 'An eight-legged creature that spins delicate silk webs.', 'A tiny spider wove a shiny web on the bush.', 'Spi + der.'),
    ('MOUSE', 'animals', '🐭', 'Chooha', 'A tiny furry rodent with a long thin tail.', 'The quiet little mouse nibbled a piece of cheese.', 'Rhymes with house.'),
    ('SQUIRREL', 'animals', '🐿️', 'Gulehri', 'A small furry tree animal with a big bushy tail.', 'A brown squirrel hid acorns near the oak tree.', 'Has double r.'),
    ('SUN', 'nature', '☀️', 'Suraj', 'The bright golden star that lights up daytime.', 'The warm sun shines brightly above the hills.', 'Rhymes with fun.'),
    ('MOON', 'nature', '🌙', 'Chaand', 'The glowing circle or crescent visible in the night sky.', 'The silver moon glows softly in the dark.', 'Has double o.'),
    ('TREE', 'nature', '🌳', 'Darakht', 'A tall woody plant with branches and green leaves.', 'Squirrels climb up the shady oak tree.', 'Ends with double e.'),
    ('CLOUD', 'nature', '☁️', 'Baadal', 'A fluffy white puff floating high in the sky.', 'That fluffy cloud looks just like a little sheep.', 'Starts with cl.'),
    ('RAIN', 'nature', '🌧️', 'Baarish', 'Drops of fresh water falling from the sky.', 'Spring flowers drink up the gentle rain.', 'Rhymes with train.'),
    ('FLOWER', 'nature', '🌸', 'Phool', 'A colorful blooming plant that smells sweet.', 'A busy bee visited the bright pink flower.', 'Flow + er.'),
    ('RIVER', 'nature', '🏞️', 'Darya / Nadi', 'A long flowing stream of fresh water.', 'Small wooden boats float down the calm river.', 'Riv + er.'),
    ('MORNING', 'nature', '🌅', 'Subah', 'The fresh early part of the day when the sun rises.', 'Good morning! Time to get ready for school.', 'Morn + ing.'),
    ('NIGHT', 'nature', '🌌', 'Raat', 'The dark quiet time when stars shine and we sleep.', 'Good night! Sweet dreams until sunrise.', 'Silent gh.'),
    ('RAINBOW', 'nature', '🌈', 'Qaus-e-Qazah', 'A bright colorful arc in the sky after sun meets rain.', 'We spotted a giant rainbow after the rainstorm.', 'Rain + bow.'),
    ('SKY', 'nature', '🌤️', 'Aasman', 'The wide open blue space above the Earth.', 'Look up at the clear blue sky today.', 'Rhymes with fly.'),
    ('STAR', 'nature', '⭐', 'Sitara', 'A tiny bright light twinkling in the night sky.', 'Make a wish on the brightest star tonight.', 'Rhymes with car.'),
    ('EARTH', 'nature', '🌍', 'Zameen / Duniya', 'Our green and blue home planet where we all live.', 'Let us keep planet Earth clean and green.', 'Starts with ea.'),
    ('WORLD', 'nature', '🌐', 'Duniya', 'The whole Earth and all the people living on it.', 'People all around the world love kind stories.', 'Starts with wor.'),
    ('LAND', 'nature', '🏞️', 'Zameen', 'Dry ground outside the oceans and seas.', 'Sailors cheered when they finally spotted dry land.', 'Rhymes with hand.'),
    ('HILL', 'nature', '⛰️', 'Pahadi', 'A raised grassy slope smaller than a mountain.', 'We walked slowly up the green hill.', 'Ends with double l.'),
    ('MOUNTAIN', 'nature', '🏔️', 'Pahad', 'A very tall rocky peak reaching high toward the clouds.', 'White snow covered the top of the tall mountain.', 'Moun + tain.'),
    ('VALLEY', 'nature', '🏞️', 'Wadi', 'Low green land resting between two hills or mountains.', 'A clear stream ran through the quiet valley.', 'Ends with ey.'),
    ('FOREST', 'nature', '🌲', 'Jangal', 'A large area filled closely with tall trees.', 'Deer and owls live peacefully in the green forest.', 'For + est.'),
    ('JUNGLE', 'nature', '🌴', 'Ghana Jangal', 'A thick warm forest with vines and bright birds.', 'Colorful parrots live high in the tropical jungle.', 'Jun + gle.'),
    ('DESERT', 'nature', '🏜️', 'Sehra / Registan', 'A very dry sandy land with little rain.', 'Camels travel easily across the hot desert.', 'Des + ert.'),
    ('BEACH', 'nature', '🏖️', 'Samandar ka Kinara', 'Warm sandy ground right beside the ocean waves.', 'Children built a sandcastle on the sunny beach.', 'Rhymes with peach.'),
    ('ISLAND', 'nature', '🏝️', 'Jazeera', 'A piece of land surrounded completely by water.', 'A tiny green island sat in the middle of the lake.', 'Silent s.'),
    ('OCEAN', 'nature', '🌊', 'Samandar', 'A huge deep body of salty water covering much of Earth.', 'Whales swim through the deep blue ocean.', 'O + cean.'),
    ('SEA', 'nature', '🌊', 'Bahr / Samandar', 'Salty blue water smaller than an ocean.', 'Bright sailboats floated across the calm sea.', 'Sounds like see.'),
    ('LAKE', 'nature', '🏞️', 'Jheel', 'A large calm body of fresh water surrounded by land.', 'Ducks paddled smoothly across the quiet lake.', 'Rhymes with cake.'),
    ('POND', 'nature', '🐸', 'Talab', 'A small pool of still water where frogs and fish live.', 'Green frogs sat on pads in the garden pond.', 'Starts with p.'),
    ('STREAM', 'nature', '💧', 'Nadi / Chashma', 'A small narrow flow of clear running water.', 'Cool water trickled over pebbles in the stream.', 'Starts with str.'),
    ('WATERFALL', 'nature', '💦', 'Aabshar', 'A steep drop where river water tumbles down rocks.', 'We heard the rushing sound of the tall waterfall.', 'Water + fall.'),
    ('WAVE', 'nature', '🌊', 'Lehar', 'A curling ridge of water rolling onto the shore.', 'A gentle ocean wave washed over our toes.', 'Rhymes with save.'),
    ('WIND', 'nature', '🌬️', 'Hawa', 'Moving air that makes tree leaves sway.', 'The strong wind lifted our colorful kite high.', 'Starts with w.'),
    ('BREEZE', 'nature', '🍃', 'Thandi Hawa', 'A soft, gentle, pleasant movement of cool air.', 'A cool evening breeze felt nice on the porch.', 'Has double e.'),
    ('STORM', 'nature', '⛈️', 'Toofan', 'Heavy rain and strong wind blowing together.', 'Stay safely inside during a loud summer storm.', 'Starts with st.'),
    ('THUNDER', 'nature', '🌩️', 'Garaj', 'The loud rumbling sound heard in the sky after lightning.', 'We heard distant thunder boom during the rain.', 'Thun + der.'),
    ('LIGHTNING', 'nature', '⚡', 'Bijli', 'A sudden bright flash of light in a storm sky.', 'A bright bolt of lightning lit up the dark clouds.', 'Starts with light.'),
    ('SNOW', 'nature', '❄️', 'Barf', 'Soft white ice flakes falling gently in winter.', 'Soft white snow covered the park benches.', 'Rhymes with grow.'),
    ('ICE', 'nature', '🧊', 'Barf', 'Frozen water that feels hard and very cold.', 'Put two cubes of ice in the lemonade.', 'Three letters: i-c-e.'),
    ('FOG', 'nature', '🌫️', 'Dhund', 'A thick low cloud near the ground that makes it misty.', 'Morning fog covered the quiet green meadow.', 'Rhymes with frog.'),
    ('HEAT', 'nature', '🔥', 'Garmi', 'Warmth coming from the sun or a fire.', 'Drink cool water during the afternoon heat.', 'Rhymes with seat.'),
    ('SHADE', 'nature', '🌳', 'Saaya', 'A cool dark spot sheltered from bright sunlight.', 'Sit in the cool shade under the big tree.', 'Starts with sh.'),
    ('LEAF', 'nature', '🍃', 'Patta', 'A flat green part growing on a plant branch.', 'A red autumn leaf floated softly to the ground.', 'Has ea.'),
    ('BRANCH', 'nature', '🌿', 'Shakh', 'A woody arm growing out from a tree trunk.', 'Two little birds rested on the oak branch.', 'Starts with br.'),
    ('ROOT', 'nature', '🌱', 'Jad', 'The underground part of a plant that drinks water.', 'Every tall tree starts with a strong root.', 'Has double o.'),
    ('SEED', 'nature', '🌰', 'Beej', 'A tiny hard speck that grows into a new plant.', 'Plant a sunflower seed in moist garden soil.', 'Has double e.'),
    ('GRASS', 'nature', '🌾', 'Ghaas', 'Short green blades covering lawns and fields.', 'Take off your shoes to feel the cool green grass.', 'Ends with double s.'),
    ('BUSH', 'nature', '🌳', 'Jhadi', 'A short leafy wooden plant smaller than a tree.', 'Pretty red roses bloomed on the garden bush.', 'Starts with b.'),
    ('ROCK', 'nature', '🪨', 'Chatan / Patthar', 'A hard solid stone resting on the ground.', 'A small lizard warmed up on a flat rock.', 'Rhymes with clock.'),
    ('STONE', 'nature', '🪨', 'Patthar', 'A small hard piece of rock.', 'Skip a smooth flat stone across the pond.', 'Starts with st.'),
    ('SAND', 'nature', '🏖️', 'Ret', 'Tiny loose grains found on beaches and in deserts.', 'Warm yellow sand stuck to our wet feet.', 'Rhymes with hand.'),
    ('MUD', 'nature', '🥾', 'Keechad', 'Soft wet soil mixed with rainwater.', 'Wear rain boots so mud stays off your socks.', 'Rhymes with bud.'),
    ('SHIRT', 'clothes', '👕', 'Qameez / Shirt', 'A cloth top with sleeves and buttons worn on your upper body.', 'Put on a clean white shirt for school.', 'Starts with sh.'),
    ('PANTS', 'clothes', '👖', 'Patloon / Pants', 'Clothing covering your legs from waist to ankles.', 'Wash the grass stains off your play pants.', 'Starts with p.'),
    ('DRESS', 'clothes', '👗', 'Frock / Dress', 'A one-piece outfit worn by girls.', 'She wore a bright yellow dress to the party.', 'Ends with double s.'),
    ('SKIRT', 'clothes', '👗', 'Skirt', 'Clothing hanging down from the waist.', 'Her blue skirt spun around as she danced.', 'Starts with sk.'),
    ('COAT', 'clothes', '🧥', 'Coat', 'A warm thick outer jacket worn in cold weather.', 'Button up your warm coat before going outside.', 'Rhymes with boat.'),
    ('JACKET', 'clothes', '🧥', 'Jacket', 'A short outer top worn over a shirt when chilly.', 'Zip up your red jacket in the cool wind.', 'Jack + et.'),
    ('SWEATER', 'clothes', '🧶', 'Sweater', 'A soft knitted warm top worn in winter.', 'Grandma knitted a cozy blue wool sweater.', 'Starts with sw.'),
    ('HAT', 'clothes', '👒', 'Topi / Hat', 'A covering worn on your head for shade or warmth.', 'Wear a wide sun hat at the beach.', 'Rhymes with cat.'),
    ('CAP', 'clothes', '🧢', 'Cap', 'A soft rounded hat with a visor in front.', 'Put on your blue baseball cap in the sun.', 'Rhymes with map.'),
    ('SHOE', 'clothes', '👟', 'Joota', 'A sturdy covering worn on your foot outside.', 'Tie the lace neatly on each shoe.', 'Starts with sh.'),
    ('SOCK', 'clothes', '🧦', 'Jurab / Mozza', 'Soft cloth worn inside shoes to keep feet cozy.', 'Put a clean sock on before your sneaker.', 'Rhymes with clock.'),
    ('BOOT', 'clothes', '🥾', 'Boot', 'A tall sturdy shoe covering your ankle for rain or snow.', 'Step over puddles in your rubber rain boot.', 'Has double o.'),
    ('SANDAL', 'clothes', '👡', 'Chappal / Sandal', 'An open warm-weather shoe with straps.', 'Wear an easy sandal to walk on the beach.', 'San + dal.'),
    ('BELT', 'clothes', '🥋', 'Belt', 'A strap worn around the waist to hold pants up.', 'Fasten your brown leather belt neatly.', 'Rhymes with felt.'),
    ('TIE', 'clothes', '👔', 'Tie', 'A neat narrow cloth knotted under a shirt collar.', 'Dad wore a blue striped tie to the office.', 'Three letters: t-i-e.'),
    ('SCARF', 'clothes', '🧣', 'Mufflar / Scarf', 'A long warm strip of cloth wrapped around the neck.', 'Wrap a soft woolen scarf when snow falls.', 'Starts with sc.'),
    ('GLOVE', 'clothes', '🧤', 'Dastana', 'A covering for your hand with spaces for each finger.', 'Wear a warm glove on each hand in winter.', 'Rhymes with love.'),
    ('POCKET', 'clothes', '👖', 'Jeb', 'A small sewn pouch in clothes for keys or coins.', 'Keep your library card safe in your pocket.', 'Pock + et.'),
    ('BUTTON', 'clothes', '🔘', 'Button', 'A small round fastener sewn onto shirts and coats.', 'Sew the loose button firmly back onto the shirt.', 'Has double t.'),
    ('ZIPPER', 'clothes', '🤐', 'Zip', 'Metal or plastic teeth that slide shut on jackets and bags.', 'Pull the zipper up gently on your backpack.', 'Has double p.'),
    ('GLASSES', 'clothes', '👓', 'Ainak / Chashma', 'Clear lenses in a frame worn over eyes to see clearly.', 'Put on your reading glasses before opening the book.', 'Has double s.'),
    ('MITTEN', 'clothes', '🧤', 'Dastana / Mitten', 'A warm winter hand cover with a cozy space for your thumb.', 'Wear a soft woolen mitten on each hand in winter.', 'Has double t.'),
    ('RING', 'clothes', '💍', 'Angoothi', 'A small circular band worn on a finger.', 'She wore a tiny silver ring on her finger.', 'Rhymes with sing.'),
    ('CROWN', 'clothes', '👑', 'Taaj', 'A golden headpiece worn by a king or queen in stories.', 'The storybook princess wore a shiny gold crown.', 'Starts with cr.'),
    ('RIBBON', 'clothes', '🎀', 'Feeta / Ribbon', 'A pretty narrow strip of cloth tied into a bow.', 'Tie a bright pink ribbon around the gift box.', 'Has double b.'),
    ('APRON', 'clothes', '🧑\u200d🍳', 'Apron', 'A cloth cover worn over clothes to stay clean while cooking.', 'Wear an apron when baking cookies in the kitchen.', 'Starts with a.'),
    ('UNIFORM', 'clothes', '🎽', 'Uniform', 'Matching clothes worn by students at the same school.', 'Keep your school uniform neat and tidy.', 'Uni + form.'),
    ('PAJAMAS', 'clothes', '🛌', 'Night Suit / Pajamas', 'Soft loose clothes worn for sleeping comfortably.', 'Put on clean pajamas after brushing your teeth.', 'Pa + ja + mas.'),
    ('SLIPPER', 'clothes', '🩴', 'Ghar ki Chappal', 'A soft comfortable indoor shoe for home floors.', 'Slide your foot into a warm fuzzy slipper.', 'Has double p.'),
    ('SHORTS', 'clothes', '🩳', 'Nikkar / Shorts', 'Short pants worn in warm summer weather.', 'Wear light cotton shorts when playing soccer.', 'Starts with sh.'),
    ('RED', 'clothes', '🟥', 'Laal / Surkh', 'The bright color of ripe strawberries and fire trucks.', 'She painted a big red heart on white paper.', 'R-e-d.'),
    ('BLUE', 'clothes', '🟦', 'Neela', 'The calm color of a clear sky and deep ocean.', 'Look at the bright blue sky above us.', 'Rhymes with true.'),
    ('GREEN', 'clothes', '🟩', 'Hara / Sabz', 'The fresh color of spring grass and tree leaves.', 'The garden is full of fresh green plants.', 'Has double e.'),
    ('YELLOW', 'clothes', '🟨', 'Peela', 'The cheerful bright color of lemons and sunflowers.', 'I drew a bright yellow sun in the corner.', 'Has double l.'),
    ('PURPLE', 'clothes', '🟪', 'Jamni / Baingani', 'The royal color made by mixing red and blue.', 'Grapes and violets are a lovely purple shade.', 'Pur + ple.'),
    ('PINK', 'clothes', '\U0001fa77', 'Gulabi', 'A soft light color made by mixing red and white.', 'A pretty pink rose bloomed by the gate.', 'Rhymes with sink.'),
    ('BROWN', 'clothes', '🟫', 'Bhoora', 'The earthy color of tree bark and chocolate.', 'A friendly brown dog wagged its tail.', 'Starts with br.'),
    ('BLACK', 'clothes', '⬛', 'Kaala', 'The darkest color, like the night sky or coal.', 'He wore clean black shoes to school.', 'Starts with bl.'),
    ('WHITE', 'clothes', '⬜', 'Safed', 'The bright pure color of snow, milk, and clouds.', 'Fluffy white clouds drifted across the sky.', 'Starts with wh.'),
    ('GRAY', 'clothes', '\U0001fa76', 'Surmai / Gray', 'A calm neutral color between black and white.', 'A soft gray elephant sprayed water.', 'Rhymes with day.'),
    ('GOLD', 'clothes', '🪙', 'Sunehra / Sona', 'A shiny warm yellow metal color.', 'You earned a shiny gold star for reading!', 'Rhymes with fold.'),
    ('SILVER', 'clothes', '🥈', 'Chandi', 'A bright shiny light gray metal color.', 'The silver moon shone above the river.', 'Sil + ver.'),
    ('CIRCLE', 'clothes', '⭕', 'Gol / Daira', 'A perfectly round shape with zero corners.', 'Draw a neat circle around the correct word.', 'Starts with C.'),
    ('SQUARE', 'clothes', '🟧', 'Chaukor / Square', 'A shape with four equal straight sides and corners.', 'A window pane often has a square shape.', 'Starts with sq.'),
    ('TRIANGLE', 'clothes', '🔺', 'Tikon / Triangle', 'A shape with three straight sides and three corners.', 'A slice of pizza looks like a triangle.', 'Tri means three.'),
    ('RECTANGLE', 'clothes', '▬', 'Mustateel', 'A four-sided shape with two long and two short sides.', 'Your classroom door is shaped like a tall rectangle.', 'Rect + angle.'),
    ('OVAL', 'clothes', '🥚', 'Baizvi / Oval', 'A stretched round shape like an egg.', 'Draw an oval face before adding eyes and a smile.', 'Starts with O.'),
    ('DIAMOND', 'clothes', '🔷', 'Heera / Diamond', 'A four-sided shape standing on one pointed corner like a kite.', 'Our colorful paper kite has a diamond shape.', 'Dia + mond.'),
    ('STRIPES', 'clothes', '🦓', 'Dhariyan', 'Long straight bands of color side by side.', 'Tigers and zebras wear neat stripes on their coats.', 'Starts with str.'),
    ('BRIGHT', 'clothes', '✨', 'Chamkeela / Roshan', 'Full of light or vivid cheerful color.', 'Wear bright colors so cars see you easily.', 'Silent gh.'),
    ('HOUSE', 'places', '🏠', 'Ghar / Makaan', 'A building where a family lives together.', 'Our cozy house has a sunny red front door.', 'Rhymes with mouse.'),
    ('ROOM', 'places', '🛋️', 'Kamra', 'A space inside a building separated by walls.', 'Keep your study room tidy and quiet.', 'Has double o.'),
    ('KITCHEN', 'places', '🍳', 'Bawarchikhana / Kitchen', 'The room in a house where food is cooked.', 'Delicious smells came from the warm kitchen.', 'Starts with kit.'),
    ('BATHROOM', 'places', '🛁', 'Ghusal-khana', 'The room with a sink, shower, and toilet.', 'Brush your teeth in the bathroom every night.', 'Bath + room.'),
    ('BEDROOM', 'places', '🛏️', 'Sone ka Kamra', 'The quiet room where your bed is kept for sleeping.', 'Turn off the lamp in your bedroom before sleep.', 'Bed + room.'),
    ('CITY', 'places', '🏙️', 'Shehar', 'A very large busy town with tall buildings and roads.', 'Many buses and trains travel across the big city.', 'C sounds like s.'),
    ('TOWN', 'places', '🏘️', 'Qasba / Chhota Shehar', 'A community smaller than a city and bigger than a village.', 'Everyone knows the friendly baker in our small town.', 'Rhymes with brown.'),
    ('VILLAGE', 'places', '🏡', 'Gaon', 'A peaceful small group of homes in the countryside.', "Green farms surround my grandparents' village.", 'Has double l.'),
    ('STREET', 'places', '🛣️', 'Gali / Sadak', 'A paved road in a town or city with houses beside it.', 'Look both ways before crossing the street.', 'Has double e.'),
    ('ROAD', 'places', '🛣️', 'Sadak', 'A long wide path for cars, bikes, and buses.', 'Cars drive carefully down the winding road.', 'Has oa.'),
    ('BRIDGE', 'places', '🌉', 'Pul', 'A strong structure built over a river or road.', 'We walked across the wooden bridge over the stream.', 'Ends with dge.'),
    ('PARK', 'places', '🌳', 'Park / Bagh', 'A green outdoor place with swings, benches, and trees.', 'Friends played on the slide at the sunny park.', 'Rhymes with dark.'),
    ('PLAYGROUND', 'places', '🛝', 'Khel ka Maidan', 'An outdoor play area with swings, slides, and climbing bars.', 'Children laughed together on the school playground.', 'Play + ground.'),
    ('ZOO', 'places', '🦁', 'Chidiya Ghar', 'A park where visitors see animals from around the world.', 'We saw giraffes and pandas at the city zoo.', 'Z + double o.'),
    ('FARM', 'places', '🚜', 'Khet / Farm', 'Land where crops are grown and cows or hens are raised.', 'Fresh milk and eggs come from a clean farm.', 'Starts with f.'),
    ('MARKET', 'places', '🛒', 'Bazaar / Market', 'A lively place where fresh fruit, clothes, and goods are sold.', 'We bought sweet mangoes at the morning market.', 'Mar + ket.'),
    ('SHOP', 'places', '🏪', 'Dukaan', 'A small store where you buy everyday items.', 'Visit the corner shop to buy fresh bread.', 'Starts with sh.'),
    ('STORE', 'places', '🏬', 'Store / Dukaan', 'A place that sells food, books, or supplies.', 'Mom bought pencils from the school supply store.', 'Rhymes with door.'),
    ('BANK', 'places', '🏦', 'Bank', 'A safe building where people keep and save money.', 'Put your saved coins in a jar before visiting a bank.', 'Rhymes with tank.'),
    ('HOSPITAL', 'places', '🏥', 'Haspatal', 'A large building where doctors and nurses care for sick people.', 'The ambulance drove gently to the clean hospital.', 'Hos + pi + tal.'),
    ('CLINIC', 'places', '🩺', 'Clinic', 'A small neighborhood health center where a doctor checks you.', 'We visited the dental clinic for a checkup.', 'Starts with cl.'),
    ('STATION', 'places', '🚉', 'Station', 'A stop where trains or buses pick up passengers.', 'Wait calmly on the platform at the train station.', 'Ends with tion.'),
    ('AIRPORT', 'places', '✈️', 'Hawai Adda / Airport', 'The place where airplanes land and take off.', 'We waved at the planes from the airport window.', 'Air + port.'),
    ('HARBOR', 'places', '⚓', 'Bandargah', 'Sheltered water beside land where ships and boats park safely.', 'Fishing boats returned gently to the quiet harbor.', 'Har + bor.'),
    ('HOTEL', 'places', '🏨', 'Hotel', 'A building where travelers rent clean rooms to sleep.', 'Our family stayed at a cozy hotel near the lake.', 'Ho + tel.'),
    ('CAFE', 'places', '☕', 'Cafe', 'A small cheerful place serving warm drinks and snacks.', 'We stopped at a quiet cafe for juice and cake.', 'Two syllables: ca-fe.'),
    ('BAKERY', 'places', '🥐', 'Bakery', 'A warm shop that bakes and sells fresh bread and cakes.', 'The bakery smelled like sweet vanilla and fresh bread.', 'Bake + ry.'),
    ('MUSEUM', 'places', '🏛️', 'Ajaib Ghar / Museum', 'A building displaying old treasures, art, and dinosaur bones.', 'Our class saw giant fossils at the science museum.', 'Mu + se + um.'),
    ('MOSQUE', 'places', '🕌', 'Masjid', 'A peaceful place of worship with domes and minarets.', 'People gather quietly at the mosque to pray.', 'Starts with mos.'),
    ('TEMPLE', 'places', '🛕', 'Mandir / Temple', 'A quiet sacred building where people pray.', 'Visitors took off their shoes outside the temple.', 'Tem + ple.'),
    ('CHURCH', 'places', '⛪', 'Girja Ghar / Church', 'A peaceful building where Christians gather to pray.', 'Bells rang softly from the neighborhood church.', 'Starts and ends with ch.'),
    ('OFFICE', 'places', '🏢', 'Daftar / Office', 'A building or room where people work at desks.', 'My aunt works on a computer in her office.', 'Has double f.'),
    ('FACTORY', 'places', '🏭', 'Karkhana / Factory', 'A large building where workers and machines make goods.', 'Workers at the toy factory painted wooden trains.', 'Fac + tory.'),
    ('CAR', 'places', '🚗', 'Gaadi / Car', 'A four-wheeled vehicle that carries a family on roads.', 'Buckle your seatbelt safely inside the car.', 'Rhymes with star.'),
    ('BUS', 'places', '🚌', 'Bus', 'A large vehicle that carries many students or travelers.', 'Wait calmly at the stop for the yellow school bus.', 'Three letters: b-u-s.'),
    ('TRAIN', 'places', '🚆', 'Rail Gaadi / Train', 'Long linked cars rolling smoothly along steel tracks.', 'The fast blue train whistled past the green fields.', 'Rhymes with rain.'),
    ('PLANE', 'places', '✈️', 'Hawai Jahaz / Plane', 'An aircraft with wings that flies high above clouds.', 'Our silver plane soared smoothly above white clouds.', 'Starts with pl.'),
    ('BOAT', 'places', '⛵', 'Kashti / Boat', 'A small vessel that floats on rivers and lakes.', 'Row the wooden boat gently across the calm pond.', 'Rhymes with coat.'),
    ('SHIP', 'places', '🚢', 'Samandari Jahaz / Ship', 'A very large vessel that crosses deep oceans.', 'The giant cargo ship sailed out of the harbor.', 'Starts with sh.'),
    ('BIKE', 'places', '🚲', 'Cycle / Bike', 'A two-wheeled vehicle you ride by pedaling with your feet.', 'Always wear a helmet when riding your bike.', 'Rhymes with like.'),
    ('TRUCK', 'places', '🚚', 'Truck', 'A big strong vehicle that carries heavy boxes and food.', 'The delivery truck brought fresh fruit to the market.', 'Starts with tr.'),
    ('TAXI', 'places', '🚕', 'Taxi', 'A car with a driver you pay to take you somewhere.', 'We took a yellow taxi to the train station.', 'Four letters: t-a-x-i.'),
    ('VAN', 'places', '🚐', 'Van', 'A roomy boxy vehicle used by families or schools.', 'Our school van picks up six children on our street.', 'Rhymes with fan.'),
    ('WHEEL', 'places', '🛞', 'Pahiya', 'A round part that turns to help bikes and cars roll.', 'Pump air into the flat front wheel of your bike.', 'Has double e.'),
    ('TICKET', 'places', '🎫', 'Ticket', 'A small paper pass that lets you ride a train or enter a zoo.', 'Hand your ticket to the friendly gate keeper.', 'Tick + et.'),
    ('COMPASS', 'places', '🧭', 'Qutub-numa / Compass', 'A small needle tool that always points north for travelers.', 'Hikers check a compass so they never lose their way.', 'Has double s.'),
    ('NORTH', 'places', '⬆️', 'Shimal / North', 'The direction straight up on most maps, toward the North Pole.', 'Birds flew north when spring weather arrived.', 'Ends with th.'),
    ('SOUTH', 'places', '⬇️', 'Junoob / South', 'The direction opposite north, straight down on most maps.', 'Geese fly south before winter snow begins.', 'Rhymes with mouth.'),
    ('EAST', 'places', '➡️', 'Mashriq / East', 'The direction where the bright morning sun rises.', 'Look toward the east to watch the sunrise.', 'Starts with ea.'),
    ('WEST', 'places', '⬅️', 'Maghrib / West', 'The direction where the golden sun sets each evening.', 'Orange clouds glowed in the west at sunset.', 'Rhymes with best.'),
]


def load_words():
    """Load the 500 daily-life words from src/data/vocabulary.json or built-in list."""
    vocab_path = Path(__file__).resolve().parent / "src" / "data" / "vocabulary.json"
    if vocab_path.exists():
        with vocab_path.open("r", encoding="utf-8") as handle:
            return json.load(handle)
    return [
        {
            "word": word,
            "topic": topic,
            "emoji": emoji,
            "urdu": urdu,
            "clue": clue,
            "example": example,
            "tip": tip,
        }
        for word, topic, emoji, urdu, clue, example, tip in BUILTIN_WORDS
    ]


WORDS = load_words()


def get_words(topic="all"):
    """Return all words or words filtered by topic."""
    if topic == "all" or topic not in TOPICS:
        return list(WORDS)
    return [item for item in WORDS if item["topic"] == topic]


def make_match_question(item, pool, mode_name="match"):
    """Create a 4-choice Word Match, Listen & Pick, or Urdu-to-English question."""
    other_words = [w["word"] for w in pool if w["word"] != item["word"]]
    if len(other_words) < 3:
        other_words = [w["word"] for w in WORDS if w["word"] != item["word"]]
    distractors = random.sample(other_words, 3)
    choices = distractors + [item["word"]]
    random.shuffle(choices)
    return {
        "mode": mode_name,
        "word": item["word"],
        "topic": item["topic"],
        "emoji": item["emoji"],
        "urdu": item["urdu"],
        "clue": item["clue"],
        "example": item["example"],
        "tip": item["tip"],
        "choices": choices,
    }


def make_missing_letter_question(item):
    """Create a Missing Letter puzzle by hiding one letter."""
    word = item["word"]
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
        "urdu": item["urdu"],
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
        "urdu": item["urdu"],
        "clue": item["clue"],
        "example": item["example"],
        "tip": item["tip"],
        "scrambled_letters": shuffled,
    }


def make_sentence_question(item, pool):
    """Create a Sentence Builder fill-in-the-blank question."""
    pattern = re.compile(rf"\b{re.escape(item['word'])}\b", re.IGNORECASE)
    if pattern.search(item["example"]):
        blanked_sentence = pattern.sub("_____", item["example"], count=1)
    else:
        blanked_sentence = f"Which word means: {item['clue']}"

    other_words = [w["word"] for w in pool if w["word"] != item["word"]]
    if len(other_words) < 3:
        other_words = [w["word"] for w in WORDS if w["word"] != item["word"]]
    choices = random.sample(other_words, 3) + [item["word"]]
    random.shuffle(choices)

    return {
        "mode": "sentence",
        "word": item["word"],
        "topic": item["topic"],
        "emoji": item["emoji"],
        "urdu": item["urdu"],
        "clue": item["clue"],
        "example": item["example"],
        "tip": item["tip"],
        "blanked_sentence": blanked_sentence,
        "choices": choices,
    }


def make_flash_card(item):
    """Create a Speed Flashcard item for quick daily review."""
    return {
        "mode": "flash",
        "word": item["word"],
        "topic": item["topic"],
        "emoji": item["emoji"],
        "urdu": item["urdu"],
        "clue": item["clue"],
        "example": item["example"],
        "tip": item["tip"],
    }


def build_round(topic="all", mode="match", count=6):
    """Build a friendly round of questions using simple Python lists."""
    pool = get_words(topic)
    selected = random.sample(pool, min(count, len(pool)))
    questions = []
    mix_modes = ["match", "missing", "scramble", "listen", "sentence", "urdu_en"]
    for idx, item in enumerate(selected):
        active_mode = mode
        if mode == "mix":
            active_mode = mix_modes[idx % len(mix_modes)]
        if active_mode == "missing":
            questions.append(make_missing_letter_question(item))
        elif active_mode == "scramble":
            questions.append(make_scramble_question(item))
        elif active_mode == "listen":
            questions.append(make_match_question(item, pool, mode_name="listen"))
        elif active_mode == "sentence":
            questions.append(make_sentence_question(item, pool))
        elif active_mode == "urdu_en":
            questions.append(make_match_question(item, pool, mode_name="urdu_en"))
        elif active_mode == "flash":
            questions.append(make_flash_card(item))
        else:
            questions.append(make_match_question(item, pool, mode_name="match"))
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
            f"Way to go! You learned {clean_word}!",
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
    print("\n" + "=" * 56)
    print("  SUNNYWORDS - 500-Word Daily Life Vocabulary Hub!")
    print("=" * 56)
    topic_keys = list(TOPICS.keys())
    print("Pick a daily life topic:")
    for idx, key in enumerate(topic_keys, start=1):
        print(f"  {idx}. {TOPICS[key]}")
    print(f"  {len(topic_keys) + 1}. All Topics (500 words)")

    topic_choice = input(f"\nEnter 1-{len(topic_keys) + 1} (default All): ").strip()
    if topic_choice.isdigit() and 1 <= int(topic_choice) <= len(topic_keys):
        topic = topic_keys[int(topic_choice) - 1]
    else:
        topic = "all"

    print("\nPick a game mode:")
    print("  1. Word Match")
    print("  2. Missing Letter")
    print("  3. Word Scramble")
    print("  4. Sentence Builder")
    print("  5. Urdu to English")
    print("  6. Mixed Fun")
    mode_map = {
        "1": "match",
        "2": "missing",
        "3": "scramble",
        "4": "sentence",
        "5": "urdu_en",
        "6": "mix",
    }
    mode_choice = input("\nEnter 1-6 (default 1): ").strip()
    mode = mode_map.get(mode_choice, "match")

    questions = build_round(topic=topic, mode=mode, count=6)
    stars = 0

    print(f"\nGreat! Let's play {len(questions)} daily life words.\n")

    for index, q in enumerate(questions, start=1):
        print(f"--- Question {index} of {len(questions)} ---")
        if q["mode"] == "sentence":
            print(f"{q['emoji']}  Fill in the blank: {q['blanked_sentence']}")
        elif q["mode"] == "urdu_en":
            print(f"{q['emoji']}  Urdu word: {q['urdu']} ({q['clue']})")
        else:
            print(f"{q['emoji']}  Clue: {q['clue']} (Urdu: {q['urdu']})")

        if q["mode"] in ("match", "sentence", "listen", "urdu_en"):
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
            result = check_answer(q["mode"], q["word"], guess)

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
            print(f"   * {result['message']}")
        else:
            print(f"   Oops! The word was {q['word']}.")
        print(f"   Example: {q['example']}\n")

    print("=" * 56)
    print(f"  All done! You earned {stars} out of {len(questions)} stars!")
    print("=" * 56 + "\n")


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
