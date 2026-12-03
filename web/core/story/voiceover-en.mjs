import { CUTSCENE_SCRIPTS } from './cutscenes.mjs';
import { FACETIME_CALL_SCRIPTS } from './screenlife.mjs';
import { PRO_TABLE_TALK, PRO_TABLE_TALK_EN } from './table-talk.mjs';

const exchange = (reply, speakerReply, speaker) => ({ reply, speakerReply, speaker });
const beat = (text, ...choices) => ({ text, choices });

export const IN_PERSON_VO_EN = {
  '1-1-arrive-zhou': beat('电饭煲里仲温着陈皮红豆沙，夜风凉，饮啖热糖水暖下胃先，今晚慢慢算牌唔使急！'),
  '1-1-arrive-danny': beat("Drop your shoulders, man—it's a folding stool in a garage, not a Google architecture review. Uncle Chen from the roast-duck shop on Valley is to your left, Ah Qiang from the tint shop's across—peek at the hand rankings if you blank out.",
    exchange("First time touching real chips. Give me a nudge on the first few hands if I mess up a bet size.", "Relax, I'm right across from you working on a duck leg—got your back!"),
    exchange("Hand rankings and pot odds are straight math. Let me play my own numbers.", "Listen to the Silicon Valley engineer! All right, let's see what happens when the cards hit the felt.")),
  '1-1-mid-1': beat("Heads up, Justin—Uncle Chen's roast-duck shop on Valley is number six-eighty-eight. Give him a six, an eight, or any flush draw and he's calling down to the river. Do not fire pure air at him!",
    exchange("Got it. If he never folds, I'll cut out all my air bluffs and charge him three full streets with made hands.", "Clean! Spoken like a risk-engine guy—cold herbal tea's on me after!"),
    exchange("Anyone calling off with bad pot odds loses seven times out of ten. Wish the pots here were bigger.", "All right, Mister Math, your call—don't say your boy didn't warn you.")),
  '1-1-mid-2': beat('后生仔几沉得住气啵，翻牌唔对路一秒就盖牌，滴酒唔沾眼皮都唔跳一下。渴咗雪柜自己攞王老吉啦。'),
  '1-1-mid-3': beat("My seat's opening up soon. Remember, seven-deuce offsuit goes straight into the muck, okay? Don't chase half a blind.",
    exchange("Got it. Don't go punting your stack away either—late-night congee after?", "Quit trying to jinx me! We'll see who picks up the tab."),
    exchange("I've got a read on the table rhythm now. I'll keep the pots under control.", "Nice and steady. Take all the time you need.")),
  '1-1-exit-win': beat("Eleven-thirty on the dot, shutters coming down! Did you see Uncle Chen chewing that toothpick staring at the empty pot? First night touching plastic chips and you solved Valley Boulevard's roast-duck king—smooth out those twenties and pocket 'em!",
    exchange("Folks at this table play straight up—win or lose, cash settles on the spot. Let's get some fresh air.", "Come on! First time in a month I've seen actual color back in your face!"),
    exchange("Every calling-station leak at one-two is wide open. A few hundred bucks is just a warm-up—next time take me to a real cardroom.", "Man, one night of plastic chips and the appetite wakes right up! Come on, let's head upstairs.")),
  '1-1-exit-bust': beat("Uncle Joe's pulling the shutter down. Getting rivered by Uncle Chen's random two-gappers on your first night doesn't mean a thing—you've got the whole table mapped now. Let's head upstairs and get some sleep!"),

  '1-2-arrive-zhou': beat('阿廷今晚带足子弹落嚟再战深码台啊？刚沏好靓铁观音，陈叔坐定三号位等你半日啦！'),
  '1-2-arrive-chen': beat('后生仔有骨气！昨晚对尖俾阿叔八六河杀都面不改色，今晚睇下系你部硅谷电脑准，定系阿叔六八八门牌旺！'),
  '1-2-mid-1': beat('咦，阿廷今晚换晒打法啵——一手虚火都唔开，每次加重注翻开全部系硬货，陈叔面前叠码薄咗一半啦！'),
  '1-2-mid-2': beat('邪门啰……点解你每次推重注都系顶对大踢脚或者暗三条㗎？连偷一把鸡都唔俾阿叔抓！'),
  '1-2-exit-win': beat('服晒你啦大工程师！滴酒唔沾拿本黑皮簿仔记数，一晚将陈叔同老赵刮得干干净净——我呢间小车库以后真系唔敢接你飞刀啦！',
    exchange("Thanks for all the warm tea these past weeks, Uncle Zhou. Late-night snacks are on me tonight—I'll still drop by for tea.", '哈哈有情有义！去外头正规大场放心飞啦后生仔！'),
    exchange("The garage ledger's settled with interest. I've hit the ceiling on neighborhood stakes—time for bigger tables.", '犀利！眼界早就唔系一块两块嘅人啦！')),
  '1-2-exit-bust': beat('深码台波动大唔出奇，你套数学路子已经稳咗好多，饮杯热铁观音定定神再来过！'),

  '1-3-arrive-danny': beat("Justinian? An emperor now? Here's your iced coffee. That's Linus at your table, and Tony Lin. If you cover a short stack, go get that bounty.",
    exchange("My name was taken. Justinian was free. And yeah, I checked the bounty math twice.", "I'll let you play. Yell when you've won our Vegas bankroll and I'll crack the beers."),
    exchange("I like it online. No faces. Linus or anybody else, same ranges, same price.", "Ice cold. I'll shut the door.")),
  '1-3-mid-1': beat("Nice! You covered that thirteen-blind stack, widened your calling range, and there's the bounty. Cash in your account already."),
  '1-3-exit-win': beat("The sun's coming up and your brand-new account just broke ten grand. We might actually drive the Fifteen to Vegas for the Series in June.",
    exchange("Ten grand won't cover three buy-ins. Four months, eight hours a day. I'll have thirty-two grand for the Horseshoe in June.", "Now that's a plan. Grab those cold beers. The sun's coming up over Alhambra."),
    exchange("I've played Linus and Tony online. In June I'd like to see them across a real table.", "And neither one will know he's sitting across from the emperor!")),
  '1-3-exit-bust': beat("Give your eyes a break. Fighting the European night shift isn't easy. Let's check that bounty calling range before you register again."),

  '2-1-arrive-ray': beat("First bracelet event with a slow clock, son? These old boys can tell how much you like a hand by the way you pick up a chip.",
    exchange("I usually play alone at a desk. A thousand people in one room takes getting used to. I'll watch my hands.", "Good. Same size for value and bluffs. Same motion, too. Make 'em pay to see what you've got."),
    exchange("Two-thirds pot. Same size whether I've got it or I'm selling it.", "Sounds good sitting here. Let's see how steady that hand is eight hours in.")),
  '2-1-mid-sora': beat("Table forty-two's getting a nice stack together. Looks like those five minutes with my charger paid off.",
    exchange("I'd have missed check-in without you. If I make a deep run, I owe you a proper pour-over.", "Good luck finding one in this convention hall. Get through today first, Justin."),
    exchange("These lights are pretty yellow. Can that film camera handle them without a flash?", "I push it to eight hundred. I like the grain. Back to your seat. They're dealing.")),
  '2-1-exit-win': beat("Fourth place in your first big room, and one flip away from a bracelet. I wasn't half that steady at your age. Next week's three-thousand six-max will suit you.",
    exchange("I can live with losing a flip. I know I belong here. See you at the six-max.", "That's the spirit. Go get your money, son."),
    exchange("Without that tip about my betting rhythm, I'd have given away two hands. I owe you tea.", "Keep your winnings out of the private games on the Strip. Get a good night's sleep.")),
  '2-1-exit-bust': beat("A thousand runners and a slow clock feel different in person. Your sizing gave a couple away. Get some water. There's another event."),

  '2-2-arrive-tony': beat("You're awfully relaxed for a new face in a three-thousand-dollar six-max. What's your name, brother?",
    exchange("Justin. I used to write backend code in Silicon Valley. First summer playing live.", "A programmer! Quick brain, steady hands. Don't expect mercy in a three-bet pot, though."),
    exchange("Justin. We played a Sunday tournament online last winter. Nice to meet in person.", "Wait, what's your screen name? Don't tell me. Give me a few hands to guess.")),
  '2-2-mid-unmask': beat("Wait. One chip, four point eight seconds on the clock. You're Justinian, aren't you?",
    exchange("I had a high spade. It's the top of my bluff-catchers. I kind of have to call.", "Come on! Four months looking for Justinian, and you're right here. The whole rail got that on video."),
    exchange("Same fifty-two cards. The screen name doesn't change much. Next hand?", "Ice cold! We drew the wrong table today.")),
  '2-2-exit-win': beat("Third place, and your fifteen-second hero call is all over Twitter. Ryan from Strip Live has been looking for you. Fifty, one hundred this weekend. Interested?",
    exchange("Two tables left and everything comes down to preflop flips. Fifty grand on a deep cash table sounds good.", "Then let Ryan's call go tonight. By morning he'll offer you a better seat."),
    exchange("I have a little over forty grand. I'll only sit if Ray and Danny buy thirty percent at face value.", "You go viral and you're still doing the bankroll math. That's almost frightening.")),
  '2-2-exit-bust': beat("So you're Justinian! Six-max can turn on one pot, brother. Take a breath. Vegas has plenty of action this week."),

  '2-3-arrive-ryan': beat("Forty thousand viewers, Justin. Even Hustler's talking about you. Hold your cards flat on the reader for two seconds. Give the truck a chance. Then have fun.",
    exchange("The show is your department. My friends have thirty percent of my action. I'm playing every chip to win.", "That's my Silicon Valley killer. Three, two, one. Take the wide shot. We're live!"),
    exchange("Got the reader. With all that straddle money out there, the pots will take care of themselves.", "Perfect. Victor and Ye already posted theirs. Take your seat.")),
  '2-3-mid-victor': beat("Three streets of value. You caught that little pause on the turn, didn't you? Too many lights here. When you're back in L.A., how about champagne in the hills?",
    exchange("The lights don't bother me. Let's settle tonight's chips before we talk about another game.", "Of course. There's always a place on Mulholland for a man who knows his business."),
    exchange("Real money and clear rules? Then I'd enjoy a quieter room.", "Lovely. After the broadcast, I'll have Sora send you the gate time.")),
  '2-3-exit-win': beat("A hundred six grand profit, seventy-four for you. Fine work. But those cards were on camera four hours. Folks will study them. Stay clear of Victor's private game.",
    exchange("Your fifteen percent comes to twenty-three four, stake included. You'll have it tomorrow. I hear you about Victor.", "I hope you do. You're the toast of the Strip tonight. Go get some sleep up on nineteen."),
    exchange("They can study my straddle strategy. Next week I'll mix it up. Let them try.", "Son, the people outside a cardroom don't play by the same rules as your software.")),
  '2-3-exit-bust': beat("Straddled games swing. Forty thousand people watching doesn't exactly loosen your hands. Get some water and give it another shot."),

  '3-1-arrive-sora': beat("Foggy drive up? I'll watch from the terrace. Marcus on your right used to work on Wall Street. He likes to flat up front and play dead. Watch him.",
    exchange("Passing me inside information? Won't your host mind?", "I helped a friend fill a table. Who takes the chips home is up to you. Go on."),
    exchange("Thanks. If the shuffle's fair, two players working together leave twice as many holes.", "Still so sure of yourself. Easy on the champagne out here in the wind.")),
  '3-1-mid-marcus': beat("Relax. No cameras up here. Nobody's calling the clock. You take all the time you need.",
    exchange("Four seconds. Then the squeeze, just like Ray said. I'll flat. Top two ought to get paid here.", "Quick reflexes. I suppose that's what the online games teach you."),
    exchange("Caught a good flop. Two pair.", "You're too modest, Mister Justinian.")),
  '3-1-exit-win': beat("Fourteen grand on your first visit! Upstairs was just a warm-up. Next Saturday we open the vault downstairs. Eighty-five thousand in escrow. Shall I save you a seat?",
    exchange("Save me a seat for Saturday. I'll be here.", "Midnight Saturday. Same gate code. Zero eight one nine."),
    exchange("Thanks for having me. Let me check my calendar for next Saturday.", "Seat one will be waiting for you, Justinian.")),
  '3-1-exit-bust': beat("Careful in the fog. Marcus and Victor squeezed you twice. Watch what follows that four-second pause next time."),

  '3-2-arrive-marcus': beat("Right on time. Phone in the lockbox. Eighty-five thousand at seat one. Sealed decks, machine shuffle. We settle up when the round is over.",
    exchange("Same squeeze as last week, I figure. Let's play.", "Good. Deal us in."),
    exchange("Who's taking seat two?", "Our host was checking the escrow receipts. Here she comes.")),
  '3-2-mid-elena-reveal': beat("Don't look at me like that, Justin. The girl with the camera at the Horseshoe was Sora. The woman who settles this game is Elena.",
    exchange("The charger. Three in the morning, talking about windows that wouldn't open. All for my eighty-five grand?", "The insomnia was real. So was the admiration. We let you catch Marcus and win fourteen grand. After that, even Danny couldn't reach you."),
    exchange("If you're not fixing the deck, how can you know you'll take everything?", "You'll understand when you're holding the very best hand in that range you're so proud of. Dealer?")),
  '3-2-exit-win': beat("The deck was fair. You trusted your ranges. That's what beat you. That last hundred forty will get you home. Stick to rooms with cameras. Don't look for Sora.",
    exchange("Back in the rain. My phone has a signal again. Sora's account just says user not found.", "Goodbye, Justin. If you get back on your feet, play somewhere you can see the sun."),
    exchange("You can hide behind a dead account. One day I'll take every chip from you with eight cameras watching.", "If you make it back from a hundred forty dollars, I'll be waiting.")),
  '3-2-exit-bust': beat("That's the last chip, Justin. The road's wet. Take your last hundred forty and get down the hill. Don't call this number again."),

  '4-1-arrive-danny': beat("Three months ago you had five hundred bucks and couldn't spring for takeout. Tonight you've got three hundred grand in escrow. Linus is in seat four. Ready?",
    exchange("Ninety days grinding up from twenty-five-dollar games. Linus is balanced. He's also human. Let's go.", "A hundred thousand people on Twitch, man. Show them Justinian's back."),
    exchange("I put Galfond and Jungleman in that challenge by name. No backing out. Lock my door.", "Done. If the roof comes off, I'll hold it up. You play.")),
  '4-1-mid-gauntlet': beat("Linus just typed good game! Galfond up next, then Jungleman. Remember how thin Phil bets the river. That polite little sizing has teeth.",
    exchange("The thinner he bets for value, the worse he'll feel facing a river jam. Coffee. Round two.", "Ice in your veins, man. Keep going."),
    exchange("Playing Linus takes it out of you. Let me wash my face. Then give me the other two.", "Cold towel. Heads up!")),
  '4-1-exit-win': beat("Linus, Galfond, Jungleman. You beat all three! Six hundred grand and the forums are melting down. What now? Stay online and haunt them forever?",
    exchange("I want real tables, real floors, daylight. Taipei first. I want all four major titles, one at a time.", "All four? Find your passport. We're bringing those things back to Alhambra!"),
    exchange("There's one way to get Beverly Hills out of my head. Win a main event in public. Taipei tomorrow.", "I'll look up the night flight right now.")),
  '4-1-exit-bust': beat("Those are three of the best heads-up players on earth. Somebody spotted a frequency. The escrow's there. Protect your check-calls and we'll go again."),

  '4-2-arrive-arron': beat("Ray asked me to look out for you. I saw those three folds. The man who took on Jungleman gets real chips back in his hands and starts looking under the table?",
    exchange("Three months ago a private game in L.A. used dead-card signals to wipe me out. I still catch myself looking over my shoulder.", "Look up. Four licensed officials, eight cameras. Giving those men a say at this table is the one thing you can still do to hurt yourself."),
    exchange("I'm jet-lagged and getting used to a live dealer. I'll open up when I know the table.", "Elton can smell hesitation from across the room. Come play. I'd like to see what you've got.")),
  '4-2-mid-elton': beat("There he is! Half an hour watching you fold and I was starting to think somebody else played that online challenge for you.",
    exchange("Jet lag's worn off. You'll have to pay for my blind from now on.", "That's the idea! Let's see who takes the lion trophy home."),
    exchange("Three orbits opening the button. That delayed bet on a dry board caps you. I had to raise.", "Arron was right. You don't miss much.")),
  '4-2-exit-win': beat("First major title. Your hand didn't shake once on that river call. Come on. Beef noodles on Yongkang Street. My treat. We'll talk Barcelona.",
    exchange("What you said about building my own cage got me through today. At least let me buy the noodles.", "Win two more titles and then you can try taking the check off me. Come on, the rain's stopped."),
    exchange("It feels good to sit at a table again. One down. Barcelona in March for the European title.", "That's the spirit. Find me in Macau in May. I'll save you a high-roller seat.")),
  '4-2-exit-bust': beat("You let that one go early on the bubble. Watch the odds and the man in front of you. That old game has no seat here. Let's get some hot noodles."),

  '4-3-arrive-elena': beat("Hello, Justin. I burned the Beverly Hills books. That fifty-three-hundred-euro buy-in? I won it myself, one hand at a time.",
    exchange("Nice to see you in daylight. Seat three against seat seven. You won't get a single chip for free.", "Good. I paid for that seat. Don't insult me by going easy. See you out there."),
    exchange("No Marcus or Victor here to signal suits. You're on your own at this table.", "I rather want to know what I can do on my own. Take your seat, Taipei champion.")),
  '4-3-mid-mateos': beat("Most newcomers lock up on a televised bubble. You just cold four-bet my squeeze, then stood up to Stephen. Are our folds paying your expenses?",
    exchange("Three orbits squeezing from the small blind. Too many offsuit high cards. A small cold four-bet prices you out.", "Fair read. Maybe those stories about Justinian's red line are true."),
    exchange("I've had a hundred forty bucks to my name in the rain. A pay jump isn't going to scare me.", "I like that attitude. Deal us in.")),
  '4-3-exit-win': beat("Impeccable heads-up play. Taipei and Barcelona back to back. I hope I draw your left in the hundred-thousand Triton in Jeju this June.",
    exchange("I'm warming up in Macau in May. I'll see you at the Triton Main in June.", "It's a date. Safe travels, Justinian."),
    exchange("Thank you. Those two spots you put me in with the big stack were as tough as anything I've played live.", "Likewise. Go and collect your silver cup. You've earned it.")),
  '4-3-exit-bust': beat("You're facing a lot of three-bets and four-bets here. That cold call left Adrian too much room after the flop. Get some sea air and come back fresh."),

  '4-4-arrive-tan': beat("Arron talks about this Silicon Valley emperor every time we have tea. Here you are! Typhoon's grounded every plane. Want to play a big pot, Justin?",
    exchange("Arron says anyone reciting solver charts at this table won't last three orbits. Let's play your game tonight.", "That's more like it! Can't stand those kids who take forever just to fold. Deal!"),
    exchange("Perfect night to build a pot. You find the bet and I'll find a hand to play.", "He's got some nerve! Tony, look at those eyes.")),
  '4-4-mid-tony': beat("You caught Tan's turn overbet with top pair! Half the pros in Europe fold there. Six months and you've got solver chops and a live player's nose.",
    exchange("When he turns a set he smiles and bets half pot to induce. He went quiet and bet big. That's what gave it away.", "You little devil! Can't even take a sip without you putting it in the equation!", "Tan Xuan"),
    exchange("The hearts missed. Neither of my black cards blocks a bluff. I have to call.", "Solid. Those guys in Jeju are in for a long week.")),
  '4-4-exit-win': beat("More than three hundred grand tonight. That's your high-roller bankroll. Marcus and Victor are in next month's fifty-thousand opener in Jeju. Settle it there, in daylight.",
    exchange("They gave me a lesson in a basement. I'll give them one back in Jeju, live on camera.", "Take your time and beat them straight up. That's how a champion does it."),
    exchange("I won't forget what you wrote on those two pages. Come to Jeju with me. Let's go get the trident.", "I'd be delighted. Jeju it is.")),
  '4-4-exit-bust': beat("Tan plays wild. Follow his rhythm and you'll lose track of the pot. Have some hot tea and come back with your own tempo."),

  '5-1-arrive-marcus': beat("The engineer from that hundred-fifty-dollar game is playing fifty-thousands now. Two trophies don't mean you can run this table.",
    exchange("No signal jammer. Nobody telling you which spades are dead. Let's see how you play your own cards.", "Enough talk. Deal."),
    exchange("Cards, please.", "Arrogant kid. We'll see.")),
  '5-1-mid-victor-crack': beat("My big blind again? Do you ever have a hand, or are you just trying to embarrass me on camera?",
    exchange("Same rules for everyone who put up fifty grand. If you want to see my cards, call.", "Fine. Take it."),
    exchange("When you checked the turn, your face said top pair. You wouldn't last two hundred hands online doing that.", "Fold.")),
  '5-1-exit-win': beat("Two seats open, the whole world watching. You beat them square. Whatever they took from you in Beverly Hills, you can leave it here.",
    exchange("I watched them walk out and felt nothing. They're not the reason I'm here. In two days I play for the trident.", "Good. You'll want a clear head for that field."),
    exchange("Danny, you brought me roast duck in room two-oh-four. Let me pay a little interest with some Jeju black pork tonight.", "Man, you're gonna make me cry. Come on, let's see how much pork this island's got!", "Danny")),
  '5-1-exit-bust': beat("You wanted to beat them in one hand. That's how you give them a price. Breathe. Play the two men in front of you like any other soft spot."),

  '5-2-arrive-koon': beat("Welcome to the hundred-thousand club. Phil and Dan told me about your challenge. Around here one blink can cost you a down payment.",
    exchange("I hear this is your backyard. That trident would look pretty good next to my first two trophies.", "You'll have to put some chips across this line to get it."),
    exchange("If I priced the chips in houses, my hands would shake. I see two hundred fifty big blinds.", "That's a pro talking. Dealer, let's see what he's got.")),
  '5-2-mid-fedor-elena': beat("You let it go against Sora, then snap me off for twice the pot? What have you got, radar?",
    exchange("Last hand I held the cards she needed to bluff. This time my black cards leave all your missed draws in.", "I can't fault a word of that.", "Sora"),
    exchange("You like telling that polarized story with the naked nut blocker. The river brick didn't help you sell it.", "Fair enough! Might be a new name on that trident tonight.")),
  '5-2-exit-win': beat("Taipei. Barcelona. Now the trident. Only the Vegas bracelet left. Look how far you've come since you needed an outlet on nineteen.",
    exchange("I missed a bracelet last summer. This time I'm going for the Main. Will you come watch?", "I've already changed my flight. Meet me by that awful ice machine on nineteen, Justin."),
    exchange("Beating you here, under the lights, settled something for me. See you at the Main next month.", "It feels better this way. Go enjoy number three.")),
  '5-2-exit-bust': beat("Watch your bluff blockers. When you're holding the draws he'd bluff, sometimes even top pair belongs in the muck. Breathe. You'll get another shot."),

  '5-3-arrive-tony': beat("Eighty-six hundred down to eighteen! Koon and Mateos are leaning on every middle stack. Neither of us is finishing tenth. Let's both make that final table.",
    exchange("The more everyone fears tenth, the wider the big stacks open. You and me, brother. Final nine.", "I like the sound of that. Let's give the rail something to yell about!"),
    exchange("Koon's been jamming for three orbits. I'll check back something strong and let him fire the river.", "Sneaky. Sit tight, Justinian.")),
  '5-3-mid-koon-bubble': beat("That turn check was a hell of a trap. On the Main Event final-table bubble, too. You have my respect.",
    exchange("If I bet the turn, you call or fold. Check like I'm scared of tenth, and you put it all in with air on the river.", "You turned all that payout pressure back on me. Enjoy the chip lead."),
    exchange("Last year I came up one flip short in a side event here. This year nobody's keeping me off that final table.", "Listen to that crowd. See you in two days.")),
  '5-3-exit-win': beat("We're in! You, me, Arron, Ivey, Negreanu, Chidwick. Have you ever seen a Main Event final nine like this?",
    exchange("Twenty-two months ago I was in wet clothes carrying plastic chips in Alhambra. One day off. Then we play for the world title.", "Go get it, brother! Everybody's watching."),
    exchange("I want to win it against the best. See you at feature table one in two days.", "Wouldn't miss it. Let's see what you've got.")),
  '5-3-exit-bust': beat("Main Event bubble's brutal. You can't fight every big stack, and you can't fold your way in either. Get the turn pots under control and come back."),

  '5-4-arrive-negreanu-ivey': beat("Almost thirty years at the Series, and I've never seen anyone show up here with Taipei, Barcelona and a trident in one season. Phil, we'd better give him a game!",
    exchange("Twenty-two months ago I needed a cheat sheet to remember a flush beats a straight. I'll give you both everything I've got tonight.", "Good. The chips don't care how long you've played. Let's go.", "Phil Ivey"),
    exchange("I didn't make the final nine to go back to the hotel with a bare wrist. Let's play.", "That's what I want to hear! Get the camera on us. Shuffle up and deal!")),
  '5-4-mid-thin-value': beat("You had me down to a queen kicker? Five thousand either way and I don't pay you off. What are you measuring those bets with, a laser?",
    exchange("With a boat you'd have started talking to the camera on the turn. That quiet snap-call told me you were worried the river might pair.", "Oh, great. Now shutting up is a tell too!"),
    exchange("If I wait for the nuts against you guys, the blinds eat me alive. Half a pot of value is worth taking.", "I give up! Phil, he's your problem now.")),
  '5-4-mid-ivey-hu': beat("Just us, Justin. No other table. No bubble. Show me what you've learned.",
    exchange("Missed clubs. A third of the pot ought to look thin. He shoves. I call. Three of a kind.", "Hell of a trap. You're the world champion, Justin."),
    exchange("Call.", "Four titles. Earned every one. Welcome to the history books, kid.")),
  '5-4-exit-win': beat("Hear that, Justin? Grand Slam world champion. That bracelet's yours. Go hug the people who got you here."),
  '5-4-exit-bust': beat("Making this table means you can play. Next time we're heads-up, leave yourself a small river bet. Give me a chance to make a mistake."),
};

export const DEALER_VO_LINES = {
  shuffle_up: "Shuffle up and deal.", check: "Check.", call: "Call.", raise: "Raise.",
  three_bet: "Three-bet.", four_bet: "Four-bet.", all_in: "All in.",
  all_in_call: "All in and a call.", showdown: "Showdown.", seat_open: "Seat open.",
};

const profile = (voice, lang, pitch = '+0Hz', rate = '+0%') => ({ voice, lang, pitch, rate });
// Curated Azure Neural Multilingual HD Voice Cast — `en-US-BrianMultilingualNeural` is 100% exclusive to protagonist Justin.
export const VOICE_PROFILES = {
  Justin: profile('en-US-BrianMultilingualNeural', 'en-US', '-1Hz', '-3%'),
  Danny: profile('en-US-SteffanNeural', 'en-US', '+0Hz', '+2%'),
  Sora: profile('en-US-AvaMultilingualNeural', 'en-US', '+0Hz', '-3%'),
  Elena: profile('en-GB-SoniaNeural', 'en-GB', '-1Hz', '-3%'),
  Zoey: profile('en-US-MichelleNeural', 'en-US', '+0Hz', '+0%'),
  Mom: profile('en-US-EmmaMultilingualNeural', 'en-US', '+0Hz', '-1%'),
  Dad: profile('en-US-ChristopherNeural', 'en-US', '-2Hz', '+2%'),
  'Mrs. Wu': profile('en-US-JennyNeural', 'en-US', '-1Hz', '-2%'),
  'Old Ray': profile('en-US-RogerNeural', 'en-US', '-3Hz', '-5%'),
  'Uncle Zhou': profile('en-HK-SamNeural', 'en-HK', '-2Hz', '-2%'),
  'Uncle Chen': profile('en-US-GuyNeural', 'en-US', '-1Hz', '+2%'),
  'Arron Zang': profile('en-US-GuyNeural', 'en-US', '-2Hz', '-3%'),
  'Phil Ivey': profile('en-US-ChristopherNeural', 'en-US', '-3Hz', '-5%'),
  'Daniel Negreanu': profile('en-CA-LiamNeural', 'en-CA', '+2Hz', '+5%'),
  'Stephen Chidwick': profile('en-GB-ThomasNeural', 'en-GB', '-2Hz', '-4%'),
  'Linus Loeliger': profile('en-IE-ConnorNeural', 'en-IE', '-1Hz', '+0%'),
  'Phil Galfond': profile('en-US-AndrewMultilingualNeural', 'en-US', '-1Hz', '-2%'),
  Jungleman: profile('en-US-EricNeural', 'en-US', '+2Hz', '+6%'),
  'Fedor Holz': profile('en-US-AndrewNeural', 'en-US', '+1Hz', '+2%'),
  'Jason Koon': profile('en-US-GuyNeural', 'en-US', '-2Hz', '-1%'),
  'Adrian Mateos': profile('en-GB-RyanNeural', 'en-GB', '+1Hz', '+2%'),
  Marcus: profile('en-GB-RyanNeural', 'en-GB', '-2Hz', '-2%'),
  Victor: profile('en-GB-ThomasNeural', 'en-GB', '-1Hz', '-2%'),
  'Tony Lin': profile('en-US-AndrewNeural', 'en-US', '+1Hz', '+4%'),
  'Leo Lin': profile('en-US-ChristopherNeural', 'en-US', '+0Hz', '+0%'),
  Kasper: profile('en-NZ-MitchellNeural', 'en-NZ', '-1Hz', '-2%'),
  Boundless: profile('en-US-SteffanNeural', 'en-US', '+1Hz', '+3%'),
  'Tan Xuan': profile('en-US-RogerNeural', 'en-US', '+1Hz', '+4%'),
  'Elton Tsang': profile('en-CA-LiamNeural', 'en-CA', '+0Hz', '+1%'),
  'TS Wang': profile('en-US-ChristopherNeural', 'en-US', '-1Hz', '-1%'),
  'Brother Ye': profile('en-US-EricNeural', 'en-US', '-2Hz', '+5%'),
  Ryan: profile('en-US-EricNeural', 'en-US', '+0Hz', '+3%'),
  'Tom Dwan': profile('en-US-AndrewNeural', 'en-US', '-1Hz', '-3%'),
  Lon: profile('en-US-GuyNeural', 'en-US', '+0Hz', '+3%'),
  Nick: profile('en-GB-RyanNeural', 'en-GB', '+0Hz', '+2%'),
  BoothHype: profile('en-GB-RyanNeural', 'en-GB', '+2Hz', '+8%'),
  Dealer: profile('en-US-AriaNeural', 'en-US', '-1Hz', '-1%'),
  Mason: profile('en-US-GuyNeural', 'en-US', '-2Hz', '-2%'),
  Logan: profile('en-US-ChristopherNeural', 'en-US', '-1Hz', '+0%'),
  Noah: profile('en-CA-LiamNeural', 'en-CA', '+0Hz', '+0%'),
  Ethan: profile('en-GB-ThomasNeural', 'en-GB', '+0Hz', '-1%'),
  Ryder: profile('en-US-SteffanNeural', 'en-US', '-1Hz', '+0%'),
  Dominic: profile('en-GB-RyanNeural', 'en-GB', '-1Hz', '+1%'),
  Wesley: profile('en-US-AndrewNeural', 'en-US', '+0Hz', '-1%'),
  Adrian: profile('en-IE-ConnorNeural', 'en-IE', '+0Hz', '+1%'),
  Julian: profile('en-NZ-MitchellNeural', 'en-NZ', '+0Hz', '+2%'),
  Oliver: profile('en-US-AndrewMultilingualNeural', 'en-US', '+1Hz', '+2%'),
  Blake: profile('en-US-ChristopherNeural', 'en-US', '+1Hz', '+3%'),
  Miles: profile('en-US-RogerNeural', 'en-US', '-1Hz', '-2%'),
  Carter: profile('en-US-GuyNeural', 'en-US', '+1Hz', '+1%'),
};
// Approved ElevenLabs V4 Voice Cast & Strict Language Partition:
// - Cantonese ('yue'): Uncle Zhou, Uncle Chen, Elton Tsang
// - Mature 58yo Maternal Chinese ('zh'): Mom (ONLY during video/FaceTime/calls)
// - Pure English ('en'): Justin, Danny, Zoey (Candidate C: Lucia), Sora/Elena, Oliver, Ryan, Booth, etc.
export const ELEVENLABS_CAST = {
  Justin: { voiceId: 'T7TOOaZZ6tdlmJhBoEjH', languageCode: 'en', stability: 0.54, similarity_boost: 0.84, style: 0.24 },
  Danny: { voiceId: 'MHBe1s2wsPCiarOzkM3Q', languageCode: 'en', stability: 0.40, similarity_boost: 0.82, style: 0.46 },
  Zoey: { voiceId: 'EkpXPRVw7LERkOks6f1W', languageCode: 'en', stability: 0.42, similarity_boost: 0.84, style: 0.44 },
  Sora: { voiceId: 'Bu3JFEroXe3V5IJVBj3d', languageCode: 'en', stability: 0.48, similarity_boost: 0.84, style: 0.35 },
  Elena: { voiceId: 'Bu3JFEroXe3V5IJVBj3d', languageCode: 'en', stability: 0.48, similarity_boost: 0.84, style: 0.35 },
  Mom: { voiceId: 'F6nGuJbivpy6qJE45XFS', languageCode: 'zh', stability: 0.50, similarity_boost: 0.82, style: 0.38 },
  Dad: { voiceId: 'pqHfZKP75CvOlQylNhV4', languageCode: 'en', stability: 0.46, similarity_boost: 0.80, style: 0.36 },
  'Mrs. Wu': { voiceId: 'XrExE9yKIg1WjnnlVkGX', languageCode: 'en', stability: 0.48, similarity_boost: 0.80, style: 0.30 },
  'Uncle Zhou': { voiceId: 'm3H5X5MHcHEGcMyb4GG1', languageCode: 'yue', stability: 0.45, similarity_boost: 0.80, style: 0.35 },
  'Uncle Chen': { voiceId: 'iN00I1rG0iipkjK4TRQ9', languageCode: 'yue', stability: 0.42, similarity_boost: 0.82, style: 0.48 },
  'Elton Tsang': { voiceId: 'QNw2aG63CKdVZC6Tafu1', languageCode: 'yue', stability: 0.46, similarity_boost: 0.80, style: 0.35 },
  Ryan: { voiceId: 'TX3LPaxmHKxFdv7VOQHJ', languageCode: 'en', stability: 0.48, similarity_boost: 0.80, style: 0.28 },
  Oliver: { voiceId: 'bIHbv24MWmeRgasZH58o', languageCode: 'en', stability: 0.45, similarity_boost: 0.80, style: 0.35 },
  'Old Ray': { voiceId: 'pqHfZKP75CvOlQylNhV4', languageCode: 'en', stability: 0.50, similarity_boost: 0.82, style: 0.28 },
  'Arron Zang': { voiceId: 'CwhRBWXzGAHq8TQ4Fs17', languageCode: 'en', stability: 0.50, similarity_boost: 0.82, style: 0.28 },
  Dealer: { voiceId: 'EXAVITQu4vr4xnSDxMaL', languageCode: 'en', stability: 0.55, similarity_boost: 0.82, style: 0.20 },
  Lon: { voiceId: 'CwhRBWXzGAHq8TQ4Fs17', languageCode: 'en', stability: 0.46, similarity_boost: 0.82, style: 0.38 },
  Nick: { voiceId: 'JBFqnCBsd6RMkjVDRZzb', languageCode: 'en', stability: 0.48, similarity_boost: 0.82, style: 0.34 },
  BoothHype: { voiceId: '9rR45HW0vcBmpCbkc4m9', languageCode: 'en', stability: 0.28, similarity_boost: 0.82, style: 0.85 },
};

const ALIASES = {
  hero: 'Justin', Justinian: 'Justin', '我': 'Justin', '你': 'Justin', '陈默': 'Justin',
  '老妈': 'Mom', '妈': 'Mom', '老陈头': 'Dad', '爸': 'Dad', '老爸': 'Dad',
  '房东吴太太': 'Mrs. Wu', '吴太太': 'Mrs. Wu', MrsWu: 'Mrs. Wu',
  coach: 'Danny', DannyCoach: 'Danny', North: 'Danny', '林小北 North': 'Danny',
  '周叔': 'Uncle Zhou', UncleZhou: 'Uncle Zhou', '茶餐厅阿叔': 'Uncle Zhou', '贴膜阿强': 'Uncle Zhou',
  '烧腊陈叔': 'Uncle Chen', UncleChen: 'Uncle Chen', '物流老赵': 'Uncle Chen',
  'Commerce 场务': 'Dealer', CommerceFloor: 'Dealer',
  '老 Ray': 'Old Ray', oldRay: 'Old Ray', '老臧': 'Arron Zang', '老臧 Arron': 'Arron Zang', 'Aaron Zang': 'Arron Zang', arron: 'Arron Zang',
  ivey: 'Phil Ivey', negreanu: 'Daniel Negreanu', chidwick: 'Stephen Chidwick',
  fedor: 'Fedor Holz', koon: 'Jason Koon', mateos: 'Adrian Mateos', llin: 'Tony Lin',
  RyanHCL: 'Ryan', marcusTrap: 'Marcus', elenaTrap: 'Elena', victorTrap: 'Victor',
  '谭轩': 'Tan Xuan', '谭老板': 'Tan Xuan', bossTan: 'Tan Xuan', alton: 'Elton Tsang', 'Alton Tsang': 'Elton Tsang',
  '烨哥': 'Brother Ye', yeGe: 'Brother Ye', 'Dom Twan': 'Tom Dwan', domTwan: 'Tom Dwan',
  ghostK: 'Kasper', boundless: 'Boundless', tsWang: 'TS Wang', Opponent: 'Wesley',
};
const names = new Map(Object.keys(VOICE_PROFILES).map(name => [name.toLowerCase(), name]));
export function voiceName(speaker = '') {
  return ALIASES[speaker] || names.get(String(speaker).toLowerCase()) || speaker;
}
export function voiceProfile(speaker) { return VOICE_PROFILES[voiceName(speaker)] || VOICE_PROFILES.Justin; }

export function normalizedVoiceText(text) {
  return String(text || '').normalize('NFKD').toLowerCase().replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
export function voiceTextKey(speaker, text) {
  const value = voiceName(speaker) + '|' + normalizedVoiceText(text);
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(36);
}

const joinLines = lines => (Array.isArray(lines) ? lines.filter(Boolean).join(' ') : lines || '').trim();
const english = value => /[A-Za-z]/.test(value) && !/[\u3400-\u9fff]/.test(value) ? value : '';
const cutsceneByLines = new Map();
for (const scene of Object.values(CUTSCENE_SCRIPTS)) {
  for (const shot of scene.shots) {
    for (const entry of shot.beats || []) cutsceneByLines.set(joinLines(entry.lines), { entry, shot });
  }
}
export function resolveCutsceneVo(entry = {}, shot) {
  const lines = joinLines(entry.lines || entry.line || entry.text);
  return entry.voEn || cutsceneByLines.get(lines)?.entry.voEn || english(lines) || resolveInPersonVo(entry, shot?.stageId);
}
export function resolveInPersonVo(entry = {}, stageId) {
  const id = typeof entry === 'string' ? entry : entry.id;
  return entry.voEn || IN_PERSON_VO_EN[id]?.text || IN_PERSON_VO_EN[stageId + '-' + id]?.text
    || english(joinLines(entry.lines || entry.line || entry.text));
}
const cutsceneChoices = {
  c_1_1_in_2: [
    exchange("Get me an umbrella. For the first few hands, kick my chair if I get the bet wrong.", "That's my guy. Black umbrella by the door. Let's roll."),
    exchange("A hundred fifty buys a real sample. Remind me of the house rules. I'll handle the pots.", "There's that Google engineer talking. Let's see what you've got at a real table."),
  ],
  act_2_1_intro_shot_2: [
    exchange("Perfect timing. My phone was about to die before I could pull up my seat card. I'm Justin. Thank you.", "Old Ray. Seat forty-two is right to my left—let's see what you've got in the Silver Ballroom."),
    exchange("Two minutes should get my check-in QR code back up. Thanks. I'm Justin.", "Steady hands, quiet mind. See you at table forty-two."),
  ],
};
export function resolveChoiceVo(entry = {}, choice, choiceIdx) {
  const options = entry.choices || [];
  const index = Number.isInteger(choiceIdx) ? choiceIdx : typeof choice === 'number' ? choice
    : options.findIndex(c => c === choice || (c.reply && c.reply === choice?.reply));
  const selected = typeof choice === 'object' && choice ? choice : options[index] || {};
  const shot = cutsceneByLines.get(joinLines(entry.lines))?.shot;
  const take = (IN_PERSON_VO_EN[entry.id]?.choices || cutsceneChoices[shot?.id])?.[index];
  return {
    reply: selected.replyEn || selected.heroVoEn || take?.reply || english(joinLines(selected.reply)),
    speakerReply: selected.speakerReplyEn || selected.remoteVoEn || take?.speakerReply || english(joinLines(selected.speakerReply)),
    speaker: take?.speaker || entry.speaker || entry.speakerId,
  };
}

// Interactive phone choices are identified by their displayed line; a turn index alone
// can't distinguish the two branches or an outbound call from an incoming story call.
const phoneEnglish = new Map(Object.entries({
  '听得见吗？汤刚烧开，我把火关小一点。': "Can you hear me? The soup just came to a boil. Let me turn it down.",
  '给我看看那锅排骨。': "Show me those ribs.",
  '这块骨头记得吧？小时候一过年你就抢这块。': "Remember this one? Every New Year, you'd grab it first.",
  '听得见，你坐着说。': "I hear you. Sit down, Mom.",
  '好。你爸出去买葱了，厨房里就咱俩。': "Your dad's out buying scallions. It's just you and me in the kitchen.",
  '你看，我桌上也有碗。': "Look, I've got a bowl on my desk too.",
  '看见了。吃完放水里泡一泡，别留到明天。': "I see it. Put it to soak when you're done. Don't leave it till tomorrow.",
  '改天教我做吧。': "Will you teach me how to make it?",
  '行，先把糖炒出颜色。下回你做，我在电话这头看。': "Of course. Brown the sugar first. Next time you cook, I'll watch from here.",
  '我在阳台晒被子。你那里怎么还黑着？': "I'm airing the quilt on the balcony. How come it's still dark there?",
  '刚躺下，没开灯。': "I just lay down. I haven't turned the light on.",
  '那我说小声点。你那边墙上怎么一闪一闪的？': "I'll speak softly. What's that flickering on your wall?",
  '给你看窗外。': "Here, look out my window.",
  '看见了，有块红色的灯牌。晚上把窗帘拉好。': "I see that red sign. Close your curtains tonight.",
  '妈，我可能要在这儿多住几天。': "Mom, I might stay here a few more days.",
  '住几天都行。明早醒了告诉我，你早饭吃了什么。': "Stay as long as you need. Tomorrow, tell me what you had for breakfast.",
  '阳台那盆葱还活着啊。': "Those balcony scallions are still alive?",
  '可不是。给你留着呢，回家下面条的时候剪。': "Of course. I'm saving them for your noodles when you come home.",
  '那你晒被子吧。': "I'll let you get back to the quilt.",
  '嗯，我给你把被角夹紧。睡吧。': "I'll clip your corners tight. Get some sleep.",
  '先别告诉爸我没睡。': "Don't tell Dad I'm still awake.",
  '好，咱俩的小秘密。': "Our little secret.",
  '你到哪儿了？我举着两杯咖啡，门都推不开。': "Where are you, man? I've got two coffees and no hand to open the door.",
  '东门，给我指个方向。': "East entrance. Which way?",
  '别跟长队走。往蓝色挂牌那边，我把杯子举起来。': "Skip the long line. Look for the blue sign. I'll hold up a cup.",
  '看我身后，是这条走廊吗？': "Is that the right hallway behind me?",
  '对，镜头右边就是。再过两根柱子。': "Yeah, on your right. Two more columns.",
  '给我留没糖的那杯。': "Save me the one without sugar.",
  '我在杯盖上画了个小黑桃，别拿错。': "Yours has a little spade on the lid. Can't miss it.",
  '你先喝，别等我。': "Start without me. Don't let it get cold.",
  '那可不行，第一口已经替你试过烫不烫了。': "Too late. I took the first sip to see if it'd burn you.",
  '听到了吗？十九楼的制冰机又开始响了。': "Hear that? The ice machine on nineteen is at it again.",
  '再听一会儿。': "Leave it a little longer.",
  '好。我离制冰机远一点，你就听清了。': "Okay. I'll step back so you can hear it properly.",
  '我也还没睡。': "I'm still awake too.",
  '走廊的灯一直亮着。': "They never turn the hallway lights off.",
  '我下来走走。': "I'll come down for a walk.",
  '带件外套，走廊冷气很足。': "Bring a jacket. That hallway gets cold.",
  '帮我拍张照片吧。': "Take a picture for me?",
  '等这卷胶片拍完，看看凌晨的灯是什么颜色。': "When I finish this roll, we'll see what color the lights are before dawn.",
  '窗外都起雾了。你下船了没有？': "The fog's rolled in. Are you off the ferry yet?",
  '你看，到了接驳站。': "See? I'm at the shuttle stop.",
  '看见蓝牌了。就站在那底下，别淋雨。': "I see the blue sign. Stay underneath, out of the rain.",
  '刚靠岸，还在等开门。': "Just docked. Waiting for the doors.",
  '别挤。我这壶茶才第一泡，时间够。': "Let the crowd go ahead. I'm only on the first steep. Plenty of time.",
  '明天几点集合？': "What time are we meeting tomorrow?",
  '八点半西翼。先把早餐吃完再过来。': "Eight thirty, west wing. Finish your breakfast first.",
  '给我留一杯。': "Save me a cup.",
  '19楼制冰机刚落完一轮冰。两罐不加糖的冰苏打，等你戴着金手链上来开拉环。': FACETIME_CALL_SCRIPTS.sora_19f_call.lines[0].voEn,
  '替我看着别让人顺走。': "Guard them for me. Nobody touches those cans.",
  '放心，谁敢碰我就拿 Contax 拍下证据。': "Relax. If anyone touches them, I'll have the evidence on film.",
  '看我这边，刚走出赛场长廊。': "Look. I just came out of the tournament hallway.",
  '看见聚光灯了，快上来喘口气吧，冠军。': "I see the lights. Come upstairs and catch your breath, champ.",
  '爸，妈——你看腕子上这条世界冠军金手链！': "Dad, Mom, look at the bracelet on my wrist!",
  '老爸：精神着呢！老陈家真出世界冠军了！！': "He looks sharp! A world champion in our family!",
  '让你们担心这么久，下礼拜我就飞回北京陪你们。': FACETIME_CALL_SCRIPTS.mom_grand_slam_home.lines[2].voEn,
  '好好好，排骨给你炖一整锅，家里顶灯一直给你留着！': "I'll make a whole pot of ribs. We're leaving the light on for you.",
  '杯子都烫好了。你人到了再出汤。': "The cups are warm. I'll pour when you get here.",
}));
for (const script of Object.values(FACETIME_CALL_SCRIPTS)) {
  for (const line of script.lines) phoneEnglish.set(line.text, line.voEn);
}
export function resolveFaceTimeVo({ speaker, voEn, text, callId, lineIndex } = {}) {
  // Mom ONLY speaks warm 58yo Chinese on video/FaceTime calls; all other FaceTime speakers use English
  if (speaker && voiceName(speaker) === 'Mom' && text && /[\u3400-\u9fff]/.test(joinLines(text))) {
    return joinLines(text);
  }
  return voEn || phoneEnglish.get(text) || english(joinLines(text)) || FACETIME_CALL_SCRIPTS[callId]?.lines[lineIndex]?.voEn || '';
}

const extraTalk = {
  'Adrian Mateos': {
    opening: ['Morning. Good luck.', 'Welcome to Barcelona. Make yourselves at home.', "Let's play."],
    bigBet: ['Squeeze. Count, please.', "Too much dead money to pass up.", 'All in. Your move.'],
    foldToHero: ['Timing that cold four-bet nicely. I fold.', 'Good counter. Take it.', 'Fold.'],
    heroBigWin: ['Tough defense.', 'Well played.', 'Nice hand.'], bust: ['Good game. See you at the final table.', 'Go win it, brother.'],
  },
  'Stephen Chidwick': {
    opening: ["Shall we?", 'Good luck.', 'Ready to deal.'], bigBet: ['All in.', 'Chips are in.', 'Big bet. Over to you.'],
    foldToHero: ['Good bet. Fold.', 'Yours.', 'Fold.'], heroBigWin: ['Good call.', 'Good read.', 'Well played.'],
    bust: ['Very solid. Congratulations.', 'Good game.'],
  },
  'Fedor Holz': {
    opening: ['Finally at the same table!', 'Feels like a good day. Deal us in.', "Let's play a few."],
    bigBet: ['That high card hits my range. Another bet.', 'All in. Do you put me on spades?', "Your decision, my friend."],
    foldToHero: ['Ha! Walked right into it. Fold.', 'Nice trap. Yours.', "No more chips from me. Next hand."],
    heroBigWin: ['Sneaky flat on the turn! Nice hand.', 'Beautiful call.', "That trophy's getting closer."],
    bust: ['Nice catch, brother! Take the trophy.', "Well played. Drinks later?"],
  },
  'Jason Koon': {
    opening: ["We're deep. Plenty of play.", 'Good luck, everyone.', 'Ready.'],
    bigBet: ["I've got to apply pressure here.", 'Overbet. Take your time.', 'All in.'],
    foldToHero: ['Solid line. I fold.', 'All yours. Nice hand.', "Don't need to force it. Fold."],
    heroBigWin: ['Very clean defense.', 'Good call.', 'Take it down.'], bust: ['Well played. Go get that title.', 'Good game, man.'],
  },
};
const openingLines = {
  Sora: ['Good luck, everyone.', 'Light looks good. Deal us in.', 'Good evening.'],
  Marcus: ['Time is money. Deal.', "Let's see whose range leaks tonight.", 'Count your chips. We can start.'],
  Victor: ['Chips are what count here.', 'Enjoy yourselves tonight.', 'Deal us in.'],
  Kasper: ['Good evening.', 'Deal.', 'Good luck.'],
  'Tony Lin': ['Look who it is! Justinian in the flesh!', "Come on, let's get a pot going.", "Don't sit on my left. I get enough three-bets already!"],
  'Leo Lin': ['Same table again. Good to see you.', 'Tough lineup today.', "Let's play."],
  '谭轩': ['A typhoon calls for big pots!', "Get those blinds and antes in!", 'Tightest player buys supper tonight!'],
  '谭老板': ["Come on, let's have a lively table!", 'Tea, everyone? Deal us in!', 'Nobody play too tight tonight!'],
  '老臧': ['Everyone settled? Deal us in.', "We're playing in daylight. Make yourself comfortable.", 'Good luck to you all.'],
  '老臧 Arron': ['Everyone settled? Deal us in.', 'Plenty of time.', 'Good luck to you all.'],
  Boundless: ["Let's pick up the pace.", "Let's see who blinks first.", 'Deal.'],
  'Tom Dwan': ['Good luck, everyone.', 'Ready. Deal us in.', 'Deep stacks make it interesting.'],
  '烨哥': ["Hear the kid from Silicon Valley can think on his feet.", "I'll straddle four hundred to get us started!", "Come on, deal. Nobody be shy!"],
  'TS Wang': ['Morning. Plenty of time to play.', "Deep structure. We've got room to work.", "Let's begin."],
  'Elton Tsang': ['The Justinian who caught Jungleman bluffing? In person?', "Relax. It's a game. Enjoy it.", "Let's have some cards."],
  'Alton Tsang': ['Relax. Deal us in.', 'Evening, everyone.', "Let's go."],
};
const shortLines = new Map(Object.entries({
  '靠，撞钢板上了……你稳住。': "Damn. Ran right into it. Hold it down, man.", '先去外头吧台等你。': "I'll be at the bar.",
  '……不可能。': "No way.", '（推开椅子一言不发离开）': "I'm out.",
  '……这手你打得确实细。济州岛见。': "You played that one beautifully. See you in Jeju.", '服了，漂亮。': "You got me. Nice hand.",
  '……这手你打得确实好。下次见。': "Well played. Next time.", '服了。': "Fair enough.",
  '看来今晚风向在你那边。': "Looks like it's your night.", '打得漂亮。': "Well played.",
  'GG，下一站再算账。': "Good game. I'll see you at the next stop.", '下次没这么便宜了。': "Next time it'll cost you.",
  'Sick hand……精彩。': "Sick hand, man.", '……精彩。': "Nice hand.",
  '行了，老头子先去喝杯热美式。': "This old man's getting a hot coffee.", '后面靠你自己了。': "It's on you now, son.",
  '辛苦了，你继续加油。': "Well played. Keep going.", '场外见。': "See you on the rail.",
  '哈哈哈痛快，算你赢！黑猪肉我请！': "What a game! You got me. Black pork's on me tonight.", '这把认栽！': "You got me!",
  '哈哈哈痛快，算你赢！': "That was fun. You win!", '……算你狠，账记着。': "Fine. I'll remember that.",
  '后面还有得算，别走太远。': "We're not done. Stick around.", '（摘下耳机点点头，推开椅子离席）': "Good game.",
  '后浪推前浪啊，后面稳着打。': "Your turn now. Keep a steady hand.", '我去外头透口气，决赛见。': "I'm stepping out for some air. See you at the final.",
  '这手认了，后面稳着打。': "You earned that one. Stay steady.", '我去外头抽根烟，决赛桌再碰。': "I'm stepping out for a smoke. See you at the final table.",
  '下风期撞钢板上了，GG。': "Ran into the top of your range. Good game.", '好牌，先撤了。': "Nice hand. I'm out.",
  '靠，真被你抓到了……算你厉害。': "Damn, you caught me. Good call.", '这把交学费了，回头再战。': "Pricey lesson. See you next time.",
  '打得很冷静，后面注意控池。': "You kept your head. Watch those pot sizes.", 'Good game，场边见。': "Good game. See you on the rail.",
  '晚上好，祝各位手顺。': "Evening, everyone. Good luck.", '筹码打光了，各位慢慢打。': "That's my last chip. Good luck, everyone.",
  '我在你身后看着，先稳住起手牌。': "I'm right behind you. Start with a hand you can play.",
}));
const bySpeaker = new Map();
for (const [speaker, pools] of Object.entries(PRO_TABLE_TALK)) {
  const dict = new Map();
  for (const [type, pool] of Object.entries(pools)) {
    const lines = (PRO_TABLE_TALK_EN[speaker] || extraTalk[speaker])?.[type] || (type === 'opening' && openingLines[speaker]);
    for (const [i, zh] of pool.entries()) if (lines?.[i]) dict.set(zh, lines[i]);
  }
  bySpeaker.set(speaker, dict);
}
function delivery(text) {
  return text.replace(/\bgg wp\b/gi, 'Good game, well played').replace(/\bgl hf\b/gi, 'Good luck, have fun')
    .replace(/\bnh\b/gi, 'Nice hand').replace(/\bwp\b/gi, 'Well played')
    .replace(/WTF\?! Seventh pair/i, 'What? A pair of sevens');
}
const coachHints = [
  [/庄位|A♠ K♦/, "You've got the button and ace-king. Raise those limpers and play the pot in position."],
  [/顶对顶踢脚|顶对大 K/, "Top pair, top kicker. Bet it for value. This table will pay."],
  [/Q♥ 9♥/, "Queen-nine suited. See if you can take a cheap flop."],
  [/翻牌两张红桃/, "Four hearts between your hand and the flop. One more and you've got a flush."],
  [/同花.*顺子|转牌你已经成花/, "Five hearts make a flush. You've got it on the turn, and it beats a straight."],
  [/半池以上/, "Half pot or bigger. Make him pay to look you up."],
  [/7-2|7♣ 2♦|省下来/, "Seven-deuce offsuit facing a raise? Easy fold. Keep those chips for a better hand."],
];
const liveTalk = {
  Danny: ["Your move, brother.", "That's the friends-and-family price?", 'You see that one, Justin?'],
  'Old Ray': ["Take your time, son.", "Let me think back through this hand.", "Changes how you feel about a pair, doesn't it?"],
  'Arron Zang': ["Count it up before you call.", "Let me work out that price.", "We'll have to do the math again."],
  Elena: ["Your turn.", "May I see your big chips, please?", "Worth a second look."],
  Marcus: ["That's the price.", "What exactly are you selling me?", "Let's see who pays now."],
  'Phil Ivey': ["On you.", "How much behind?", "Different hand now."],
  'Daniel Negreanu': ["What's your guess? Two pair?", "Wait. You want a call here?", "Oh boy! Who liked that card?"],
  'Stephen Chidwick': ["Over to you.", "A count, please.", "That changes the value range."],
  'Fedor Holz': ["Let's see what you do with that.", "Are you trying to move me off a pair?", "Interesting card for the blockers."],
  'Jason Koon': ["Take your time.", "What's the count?", "A few more hands get there."],
  'Linus Loeliger': ["Your move.", "Checking the size.", "Different range now."],
  'Phil Galfond': ["See what you make of that.", "Which worse hands do you want calling?", "That's an interesting card for both ranges."],
  Jungleman: ["Come on. You calling?", "Seriously? That much?", "You've got to be kidding me!"],
  'Adrian Mateos': ["Up to you.", "Give me a second.", "That changes the pressure."],
  'Tony Lin': ["What are you catching me with?", "How much air is in that price?", "That card changes both our stories."],
  'Leo Lin': ["What's your bluff-catcher?", "What worse hand pays you?", "Value combos just changed."],
  Kasper: ["Chips are in.", "Give me a second to work out my price.", "That changes the combos."],
  Boundless: ["Pay up to see it.", "You put me on a bluff-catcher?", "Someone with a blocker likes that card."],
  'Tan Xuan': ["Who's coming with me?", "Now that's a proper pot!", "This could be a good one."],
  'Elton Tsang': ["There's your price.", "Let me think through those sizings.", "That shifts the equities."],
  'TS Wang': ["Plenty of time.", "Give me a second to count the value hands.", "Interesting board now."],
  'Brother Ye': ["Got the cameras on me? Chips are in!", "Are you trying to steal from me?", "Get a close-up on that card!"],
  Victor: ["Call or fold?", "Might have to see those cards.", "Interesting card."],
  'Tom Dwan': ["Your turn.", "Can I get the count again?", "Interesting."],
  Mason: ["Keep me company.", "Expensive to hang on to a pair.", "Now you've got me worried."],
  Logan: ["Chips don't earn interest here.", "That's a steep price to draw.", "Top pair won't like that."],
  Noah: ["That's my number.", "Charging me already?", "Dealer's making us sweat."],
  Ethan: ["I'll wait.", "Let me count it out.", "That's a rough card."],
  Ryder: ["Chips across the line.", "Give me a moment.", "That changes the board."],
  Dominic: ["Your action.", "Let me think this through.", "Interesting runout."],
  Wesley: ["Over to you.", "Working out the pot odds.", "That card shifts things."],
  Adrian: ["Your move.", "Checking your sizing.", "Big card on the felt."],
  Julian: ["Take your time.", "Counting the combos.", "That changes things."],
  Oliver: ["Action's on you.", "Let me look at my stack.", "Tricky card."],
  'Uncle Zhou': ['到你讲嘢啦后生仔。', '落注咁狠嘅？等我计下条数先。', '呢张牌一开，个底池热闹啰！'],
  'Uncle Chen': ['快啲出牌啦，咪磨蹭！', '又加注？阿叔门牌六八八唔惊你唬㗎！', '睇下呢张牌帮边个啰！'],
  Blake: ["Here's the bet.", "Thinking it over.", "Interesting turn of events."],
  Miles: ["Your decision.", "Give me a second.", "Board just got dangerous."],
  Carter: ["Play on.", "Let me do the math.", "Watch that texture."],
};
const neutralTalk = ["Over to you.", "Give me a second.", "That changes things."];

export const BOOTH_VO_LINES = [
  ['booth_deal', 'Lon', 'The cards are in the air. Our feature seat belongs to Justinian.'],
  ['booth_intro_open', 'Lon', 'Back at the feature table with Justinian. The blinds are out—let’s see who opens.'],
  ['booth_intro_lineup', 'Lon', 'Another deal under the bright studio lights. Justinian is right in the middle of the action.'],
  ['booth_intro_track', 'Lon', 'Cards in the air at the feature table. Justinian will track every chip that goes into this pot.'],
  ['booth_runout', 'BoothHype', 'ALL IN AND CALLED! Nobody breathe—every single eye in the building is locked on the river!'],
  ['booth_hero_call', 'BoothHype', 'JUSTINIAN MAKES THE CALL! Ice in his veins under all that river pressure—show us the cards!'],
  ['booth_snap', 'BoothHype', 'SNAP CALL FROM JUSTINIAN! Zero hesitation on that river decision—cards on their backs right now!'],
  ['booth_hero_allin', 'BoothHype', 'JUSTINIAN SHOVES THE WHOLE STACK IN! Every single chip goes flying across the line!'],
  ['booth_hero_overbet_jam', 'BoothHype', 'JUSTINIAN RIPS IT ALL IN FOR MORE THAN THE POT! Unbelievable pressure under the studio lights!'],
  ['booth_villain_allin_hero', 'BoothHype', 'ALL THE CHIPS GO IN! Justinian still has cards in front of him—what a colossal spot!'],
  ['booth_villain_allin', 'BoothHype', 'EVERY CHIP GOES ACROSS THE LINE! All in at the feature table!'],
  ['booth_villain_overbet_jam', 'BoothHype', 'MASSIVE ALL-IN OVERBET, BIGGER THAN THE POT! Putting the entire defending range to the ultimate test!'],
  ['booth_hero_squeeze', 'Nick', 'Justinian squeezes. That dead money is sitting right there, and two folds pay for this immediately.'],
  ['booth_squeeze', 'Nick', 'There is the preflop squeeze. With dead money in the middle, two folds make this very profitable.'],
  ['booth_hero_three_bet', 'Nick', 'There’s the three-bet from Justinian. The opener now has to pay again just to see a flop.'],
  ['booth_villain_three_bet', 'Nick', 'Three-bet goes out. The opener has to pay a real price now just to see three cards.'],
  ['booth_hero_cold4', 'BoothHype', 'COLD FOUR-BET FROM JUSTINIAN! Stepping right into two uncapped ranges—pure fearlessness!'],
  ['booth_cold4', 'BoothHype', 'COLD FOUR-BET OUT OF NOWHERE! Who on earth has the nerve to bluff into both raisers here?!'],
  ['booth_hero_four_bet', 'Nick', 'Justinian four-bets. Value hands want action here, and any bluff loves blocking an ace.'],
  ['booth_four_bet', 'Nick', 'Four-bet across the line. The pot is swelling before we even see a flop.'],
  ['booth_hero_overbet', 'BoothHype', 'BIGGER THAN THE POT FROM JUSTINIAN! Absolute maximum heat on every one-pair bluff-catcher!'],
  ['booth_overbet', 'BoothHype', 'OVERBET! Bigger than the pot—putting every single bluff-catcher right into the blender!'],
  ['booth_hero_river_bet', 'BoothHype', 'HEAVY RIVER BOMB FROM JUSTINIAN! Huge bet across the line with zero cards left to come!'],
  ['booth_river_bet', 'BoothHype', 'MASSIVE RIVER BET INTO THE MIDDLE! No more cards to come—pay the price or lay it down!'],
  ['booth_hero_turn_barrel', 'Nick', 'Justinian fires a second barrel on the turn. Floating hands have another steep price to pay.'],
  ['booth_turn_barrel', 'Nick', 'Second barrel on the turn. Hands that peeled the flop now face a real test.'],
  ['booth_hero_flop_cbet', 'Nick', 'Justinian follows up on the flop, keeping the initiative in the hand.'],
  ['booth_flop_cbet', 'Nick', 'Continuation bet on the flop. Even a small sizing puts unpaired hands in a tough spot.'],
  ['booth_check', 'Nick', 'Justinian checks it back. That can cap the range, but I’d leave room for a trap.'],
  ['booth_villain_check', 'Nick', 'Checked back in position. Often a capped range, though at this level traps are always live.'],
  ['booth_showdown_hero', 'BoothHype', 'JUSTINIAN TAKES IT DOWN AT SHOWDOWN! Clinical, surgical execution under the bright lights!'],
  ['booth_showdown_villain', 'BoothHype', 'SHIPPED ACROSS THE FELT AT SHOWDOWN! Every single street mattered on that board!'],
  ['booth_split', 'Lon', 'Cards on their backs, and more than one player is getting paid. The dealer sorts out the pots.'],
];

export const CANTONESE_TABLE_COMMON = [
  '今晚打得痛快，各位慢慢玩啦！',
  '靓牌，收好筹码啦！',
  '大家手顺，派牌啦！',
  '落得好，个池归你啦。',
  '全推！睇你有冇胆接！',
  '原来系呢手牌，我记住你路数啦！',
  '跟注。',
];

export function resolveTableTalkVo(speaker, zhText, spot = {}) {
  const zh = joinLines(zhText);
  if (!zh) return '';
  const s = spot || {};
  const name = voiceName(speaker);
  const isCantonese = name === 'Uncle Zhou' || name === 'Uncle Chen';
  if (isCantonese) {
    const voice = liveTalk[name];
    if (s.kind === 'bust') return CANTONESE_TABLE_COMMON[0];
    if (s.kind === 'win' || zh.includes('一手净赢')) return CANTONESE_TABLE_COMMON[1];
    if (s.kind === 'show' || zh.startsWith('你亮的是')) return CANTONESE_TABLE_COMMON[5];
    if (zh.startsWith('平跟入池')) return CANTONESE_TABLE_COMMON[6];
    if (s.kind === 'deal' || s.last?.type === 'street') return voice[2];
    if (s.last && ['raise', 'bet'].includes(s.last.type)) {
      const facing = s.facing ?? (s.last.seat === 0);
      return facing ? voice[1] : voice[0];
    }
    if (/开|发牌|祝|晚上好|来吧/.test(zh)) return CANTONESE_TABLE_COMMON[2];
    if (/弃|盖掉|盖牌|归你/.test(zh)) return CANTONESE_TABLE_COMMON[3];
    if (/全推|全下/.test(zh)) return CANTONESE_TABLE_COMMON[4];
    if (/好牌|收好|漂亮/.test(zh)) return CANTONESE_TABLE_COMMON[1];
    return voice[2];
  }
  const indexed = bySpeaker.get(speaker)?.get(zh) || bySpeaker.get(name)?.get(zh);
  if (indexed) return delivery(indexed);
  if (shortLines.has(zh)) return shortLines.get(zh);
  if (english(zh)) return delivery(zh);
  if (name === 'Danny') {
    const hint = coachHints.find(([re]) => re.test(zh));
    if (hint) return hint[1];
  }
  if (s.kind === 'bust') {
    const text = s.line || zh;
    const translated = shortLines.get(text) ?? bySpeaker.get(speaker)?.get(text) ?? bySpeaker.get(name)?.get(text) ?? english(text);
    return delivery(translated || 'Good game. Good luck, everyone.');
  }
  if (s.kind === 'win' || zh.includes('一手净赢')) {
    if (name === 'Danny') return "Late dinner's on you, Justin.";
    const winPool = (PRO_TABLE_TALK_EN[speaker] || PRO_TABLE_TALK_EN[name] || extraTalk[speaker] || extraTalk[name])?.heroBigWin;
    return delivery(winPool?.[0] || 'Nice hand.');
  }
  if (s.kind === 'show' || zh.startsWith('你亮的是')) {
    if (zh.includes('我还得替你算')) return "Only one of that suit? I had to give you credit for the flushes.";
    return zh.includes('一对都没') || zh.includes('高牌') ? "You showed me air? You got me." : "So that's in your range. I'll remember it.";
  }
  if (zh.startsWith('平跟入池')) return "Call.";
  const voice = liveTalk[name] || neutralTalk;
  if (s.kind === 'deal' || s.last?.type === 'street') return voice[2];
  if (s.last && ['raise', 'bet'].includes(s.last.type)) {
    const facing = s.facing ?? (s.last.seat === 0);
    return facing ? voice[1] : voice[0];
  }
  if (/开|发牌|祝|晚上好|来吧/.test(zh)) return 'Good luck, everyone. Deal us in.';
  if (/弃|盖掉|盖牌|归你/.test(zh)) return 'Good bet. Take it.';
  if (/全推|全下/.test(zh)) return 'All in.';
  if (/好牌|收好|漂亮/.test(zh)) return 'Nice hand.';
  return voice[2];
}

export function collectTableTalkClipEntries() {
  const out = [];
  const push = (spk, txt) => {
    const t = delivery(String(txt || '').trim());
    if (t) out.push([voiceName(spk), t]);
  };
  for (const [, hint] of coachHints) push('Danny', hint);
  for (const [spk, arr] of Object.entries(liveTalk)) {
    for (const line of arr) push(spk, line);
    const isCantonese = spk === 'Uncle Zhou' || spk === 'Uncle Chen';
    const commonPool = isCantonese ? CANTONESE_TABLE_COMMON : [
      'Good game. Good luck, everyone.',
      'Nice hand.',
      'Good luck, everyone. Deal us in.',
      'Good bet. Take it.',
      'All in.',
      "Only one of that suit? I had to give you credit for the flushes.",
      'You showed me air? You got me.',
      "So that's in your range. I'll remember it.",
    ];
    for (const common of commonPool) push(spk, common);
  }
  for (const spk of ['Marcus', 'Elena', 'Victor']) push(spk, 'Call.');
  push('Danny', "Late dinner's on you, Justin.");
  for (const [spk, dict] of bySpeaker.entries()) {
    for (const line of dict.values()) push(spk, line);
  }
  const speakerBustLines = {
    Danny: ['靠，撞钢板上了……你稳住。', '先去外头吧台等你。'],
    Marcus: ['……不可能。', '（推开椅子一言不发离开）'],
    'Tony Lin': ['……这手你打得确实细。济州岛见。', '服了，漂亮。'],
    'Leo Lin': ['……这手你打得确实好。下次见。', '服了。'],
    Elena: ['看来今晚风向在你那边。', '打得漂亮。'],
    Boundless: ['GG，下一站再算账。', '下次没这么便宜了。'],
    'Tom Dwan': ['Good game, man.', 'Sick hand……精彩。', 'Good game.', '……精彩。'],
    'Old Ray': ['行了，老头子先去喝杯热美式。', '后面靠你自己了。'],
    Sora: ['辛苦了，你继续加油。', '场外见。'],
    'Tan Xuan': ['哈哈哈痛快，算你赢！黑猪肉我请！', '这把认栽！', '哈哈哈痛快，算你赢！'],
    Victor: ['……算你狠，账记着。', '后面还有得算，别走太远。'],
    Kasper: ['Good hand.', '（摘下耳机点点头，推开椅子离席）'],
    'Arron Zang': ['后浪推前浪啊，后面稳着打。', '我去外头透口气，决赛见。', '这手认了，后面稳着打。', '我去外头抽根烟，决赛桌再碰。'],
    'TS Wang': ['下风期撞钢板上了，GG。', '好牌，先撤了。'],
    'Brother Ye': ['靠，真被你抓到了……算你厉害。', '这把交学费了，回头再战。'],
    'Elton Tsang': ['打得很冷静，后面注意控池。', 'Good game，场边见。'],
  };
  for (const [spk, zhArr] of Object.entries(speakerBustLines)) {
    for (const zh of zhArr) push(spk, shortLines.get(zh) || zh);
  }
  return out;
}

// Explicit Screenlife Live Call, IG Live Video & Conditional Cutscene VO Lines for Chapters 1-1 & 1-2
export const CH1_CALL_VO_LINES = [
  ['ch1_car_mom_1', 'Mom', '喂，儿子？这会儿没开会吧？跟你说个气人的事——'],
  ['ch1_car_mom_2', 'Mom', '你爸背着我拿养老金买什么美光末日期权，一晚上跌没了两万八！早上还偷偷在网上买六十八块钱的假鱼饵！'],
  ['ch1_car_mom_3', 'Mom', '对了，我刷手机老看见说美国硅谷大裁员，你们组稳当吧？'],
  ['ch1_car_hero_truth', 'Justin', "Mom... honestly, I got laid off yesterday. I'm driving down to L.A. right now to crash at Danny's place."],
  ['ch1_car_hero_hide', 'Justin', 'Totally safe, Mom. Just took a couple days off to drive down to Southern California.'],
  ['ch1_car_mom_truth', 'Mom', '什么时候的事啊？你先把车开稳，住的地方安排好了吗？'],
  ['ch1_car_dad_truth', 'Dad', "As long as you're okay, son, nothing else matters! Got enough money on your card? Say the word and I'll return that fishing rod and wire it right over!"],
  ['ch1_car_mom_hide', 'Mom', '那就好。到了给妈发个消息啊，少喝冰美式，胃受不了。'],
  ['ch1_ft_ryan_1', 'Ryan', "Justin, right? Look, I've got an architecture review at two-thirty, so let's skip the small talk and jump straight into the code."],
  ['ch1_ft_ryan_2', 'Ryan', 'Build a distributed sliding-window rate limiter with burst weights, and get all fourteen concurrency tests green at the bottom.'],
  ['ch1_ft_ryan_3', 'Ryan', 'Ten minutes, fifty seconds... First compile, all green?'],
  ['ch1_ft_ryan_4', 'Ryan', 'Can I ask—do you have a second monitor propped up to the right of your phone? Since minute three, your eyes kept drifting fifteen degrees up and right. That is the exact eye-line pattern of those invisible A.I. cheating overlays.'],
  ['ch1_ft_hero_calm', 'Justin', "To my right is the balcony window. I look outside when I'm thinking through edge cases. Give me another problem right now—I'll keep both hands in frame and write it from scratch."],
  ['ch1_ft_hero_rebut', 'Justin', 'Finishing a medium sliding-window problem in ten minutes counts as cheating at your company?'],
  ['ch1_ft_ryan_5', 'Ryan', "No need for that. I've archived the session recording—we follow a standard evaluation process, and H.R. will follow up by email."],
  ['cut_c_1_1_s10_danny_invite_known', 'Danny', "Quit staring at that dark screen! You already grilled me over text about downstairs anyway—Uncle Joe just called up that the sweet red-bean soup is ready, and Roast-Duck Chen just sat down. Come on, let's win back what I donated to that mooncake tin!"],
  ['cut_c_1_1_s10_garage_chen', 'Uncle Zhou', '阿 Dan 仲记住上礼拜输落铁盒嗰几百蚊啊？今晚特登搬个硅谷大救兵落嚟报仇呀？'],
  ['vo_ig_zoey_tv', 'Zoey', "What the filings don't show you on page one is how tightly Series B bridge loans are tied to tech headcount freezes right now. Back to you in Midtown."],
  ['vo_ig_zoey_bar', 'Zoey', 'Chloe swore it was just one mezcal negroni after filing the story—it is past midnight on Orchard Street and nobody is going home! Stop filming me, Chloe!'],
  ['vo_ig_zoey_hotel', 'Zoey', 'One-ten AM in Chicago after fourteen hours of depositions. Everybody thinks financial journalism is glamorous until dinner is cold pizza on a hotel floor.'],
  ['ch12_bust_chen_1', 'Uncle Chen', '后生仔火气几猛喎，跟埋你睇张河牌啦！'],
  ['ch12_bust_chen_2', 'Uncle Chen', '哈哈！铺头门牌六百八十八，六同八梗系同命啦，多谢晒后生仔！'],
  ['ch12_ft_zoey_open', 'Zoey', "See the Ferris wheel behind me? The wind out here is whipping my hair everywhere... Hey, tilt your camera up—let me inspect how Engineer Chen looks now that he's escaped the Google salt mines."],
  ['ch12_ft_hero_brag', 'Justin', 'Never better. Back at Google I spent half my week watching three Gemini directors fight over slide decks while burning compute on duct-taped launches. Going solo down here is peaceful—weekend drinks on the Westside, seeing a couple creative people, zero complaints.'],
  ['ch12_ft_zoey_brag', 'Zoey', "Wow, thriving career, Westside situationships—honestly a miracle Google stock hasn't crashed without you... Justin, your chin still tilts up five degrees every time you're bluffing. Hated that habit in college, still hate it now—I just don't have the energy to call your bluff."],
  ['ch12_ft_hero_tease', 'Justin', "Obviously—not getting paged at three AM because somebody's Gemini inference pipeline melted saves a lot of hair. What about you, though? You look sharp as hell on TV, but up close you've got dark circles for days. How many all-nighters did New York put you through?"],
  ['ch12_ft_zoey_tease', 'Zoey', "...Wait, you actually watched my TV segment? Okay, tiny point for you. M&A reporting doesn't come with bedtime—and stop giving me that soft look, Justin. Every time you act sweet it's trouble, and I'm way past falling for it."],
  ['ch12_ft_zoey_uber', 'Zoey', "My Uber to LAX just pulled up with hazards on by the pier arch—nine-thirty red-eye back to JFK. You've got thirty seconds left, Mr. Big Shot, anything else you need to brag about?"],
  ['ch12_ft_hero_spark', 'Justin', "Nothing—cut that whole bragging bit off the record. Honestly, I just wanted to see your face and make sure you're doing okay... Text me when you touch down at JFK, and don't edit copy on the red-eye."],
  ['ch12_ft_zoey_spark', 'Zoey', "...God, you're annoying—waiting till my ride pulls up to sound like an actual human being. Fine. Back in New York, if you're not out on one of your Westside dates before eleven-thirty my time, maybe I'll pick up. Bye, Justin."],
  ['ch12_ft_hero_armor', 'Justin', "All set—seeing Reporter Wang running Manhattan is all the update I needed. Go catch your flight, and next time you're out west, dinner's somewhere with actual silverware."],
  ['ch12_ft_zoey_armor', 'Zoey', "Smooth talker. Putting that silverware dinner on the record—just don't pull your classic disappearing act again. Gotta run, don't stay up too late in L.A."],
];

// Director-curated emotional prosody, breath pauses, subtle pitch coloration & room acoustics for Chapter 1-1
export const CH1_DIRECTED_TAKES = {
  // S2: Post-layoff shock & numbness in the rain
  cut_c_1_1_s2_parking_0: {
    space: 'intimate', pitch: 0.975,
    segs: [
      ['The wipers keep scraping across the glass.', 0.89, 540, 0.92],
      ['The email clearly said do not come to campus...', 0.88, 560, 0.88],
      ['yet my hand still reaches for the door handle.', 0.87, 90, 0.84],
    ],
  },
  cut_c_1_1_s2_turnstile_0: {
    space: 'intimate', pitch: 0.97,
    segs: [
      ['Green light for the guy ahead of me.', 0.91, 480, 0.92],
      ['I tap my badge, red.', 0.88, 600, 0.88],
      ['Flip it over and tap again, still red.', 0.86, 680, 0.82],
      ['Seven or eight wet-shouldered engineers stand by the lobby couches, staring at their phones in dead silence,', 0.89, 380, 0.87],
      ['while an old security guard quietly hands me an eight-hundred hotline card.', 0.88, 90, 0.83],
    ],
  },
  cut_c_1_1_s2_rearview_0: {
    space: 'intimate', pitch: 0.975,
    segs: [
      ['I toss the wet badge into the glove box.', 0.90, 520, 0.90],
      ['Past the second stoplight,', 0.89, 340, 0.87],
      ['that cold four-story glass building disappears from the rearview mirror.', 0.87, 90, 0.83],
    ],
  },
  // S4: Hollow midnight balcony & Mrs. Wu at the rainy porch door
  cut_c_1_1_s4_empty_night_0: {
    space: 'intimate', pitch: 0.96,
    segs: [
      ['I just lay there.', 0.85, 680, 0.84],
      ['My mind completely blank...', 0.84, 620, 0.80],
      ['ears ringing.', 0.83, 90, 0.76],
    ],
  },
  cut_c_1_1_s4_landlord_knock_0: {
    space: 'porch', pitch: 1.01,
    segs: [
      ['Justin? I saw your car parked out by the curb since noon.', 0.96, 420, 0.98],
      ['The news has been talking about layoffs at your company all day.', 0.94, 480, 0.94],
      ['Your lease is up next month, and if you renew, rent goes up to twenty-nine fifty.', 0.95, 580, 0.96],
      ["Wait... why don't you even have a light on in there?", 0.91, 440, 0.92],
      ['Just let me know by Sunday, okay?', 0.94, 90, 0.90],
    ],
  },
  cut_c_1_1_s4_landlord_knock_1: {
    space: 'porch', pitch: 0.975,
    segs: [
      ['No need to wait till Sunday, Mrs. Wu.', 0.90, 480, 0.90],
      ["I won't be renewing next month.", 0.89, 440, 0.88],
      ["I'll clean the place up tomorrow and leave the keys in the mailbox.", 0.90, 90, 0.86],
    ],
  },
  // S5: CarPlay Bluetooth hands-free call with Mom & Dad + Grapevine LA vista
  ch1_car_mom_1: {
    space: 'car_bt', pitch: 1.01,
    segs: [
      ["Justin, honey? You're not in a meeting right now, are you?", 0.99, 360, 0.98],
      ['Listen to what your father just pulled.', 1.02, 80, 1.0],
    ],
  },
  ch1_car_mom_2: {
    space: 'car_bt', pitch: 1.02,
    segs: [
      ['Behind my back, he put our pension money into short-dated Micron options and lost four thousand bucks overnight!', 1.03, 420, 1.0],
      ['And this morning I caught him ordering plastic fishing lures online!', 1.02, 80, 0.98],
    ],
  },
  ch1_car_mom_3: {
    space: 'car_bt', pitch: 0.99,
    segs: [
      ['Oh, by the way, I keep seeing videos about big layoffs in Silicon Valley.', 0.93, 420, 0.94],
      ['Your team is safe, right?', 0.91, 80, 0.92],
    ],
  },
  ch1_car_hero_truth: {
    space: 'intimate', pitch: 0.975,
    segs: [
      ['Mom, honestly, I got laid off yesterday.', 0.89, 480, 0.90],
      ["I'm driving down to L.A. right now to crash at Danny's place.", 0.91, 80, 0.88],
    ],
  },
  ch1_car_hero_hide: {
    space: 'intimate', pitch: 1.01,
    segs: [
      ['Totally safe, Mom.', 0.99, 340, 0.98],
      ['Just took a couple days off to drive down to Southern California.', 0.98, 80, 0.95],
    ],
  },
  ch1_car_mom_truth: {
    space: 'car_bt', pitch: 0.99,
    segs: [
      ['When did that happen?', 0.96, 380, 0.98],
      ['Keep your eyes on the road first—do you have a place to stay tonight?', 0.94, 80, 0.96],
    ],
  },
  ch1_car_dad_truth: {
    space: 'car_bt', pitch: 0.98,
    segs: [
      ["As long as you're okay, son, nothing else matters!", 0.98, 380, 1.0],
      ['Got enough money on your card?', 0.96, 340, 0.98],
      ["Say the word and I'll return that fishing rod and wire it right over!", 0.98, 80, 1.0],
    ],
  },
  ch1_car_mom_hide: {
    space: 'car_bt', pitch: 0.99,
    segs: [
      ['Thank goodness.', 0.94, 380, 0.95],
      ['Text me when you get there, okay?', 0.95, 340, 0.94],
      ["And go easy on the iced coffee, your stomach can't take it.", 0.94, 80, 0.92],
    ],
  },
  cut_c_1_1_s5_basin_open_0: {
    space: 'intimate', pitch: 0.995,
    segs: [
      ['Cresting the last dry ridge of the Grapevine,', 0.93, 440, 0.94],
      ['warm Southern California sunlight floods the windshield,', 0.94, 380, 0.98],
      ['and the whole Los Angeles basin and skyline open up below.', 0.92, 90, 0.96],
    ],
  },
  // S6: Danny welcoming Justin on the sunny Alhambra balcony
  cut_c_1_1_s6_danny_sofa_0: {
    space: 'balcony', pitch: 1.01,
    segs: [
      ['Man, you really drove straight down in five and a half hours!', 1.02, 420, 1.0],
      ["Look, the bedroom's a disaster, so the big couch and this south-facing balcony are all yours—just grabbed a fresh quilt from Target.", 0.99, 440, 0.98],
      ["Don't say a word about rent or utilities.", 0.96, 360, 0.96],
      ['Crash here till you land a new offer, or hey, we just stare at palm trees together!', 1.00, 90, 0.98],
    ],
  },
  // S7: Arroyo AI FaceTime live coding interview
  ch1_ft_ryan_1: {
    space: 'facetime', pitch: 1.01,
    segs: [
      ['Justin, right?', 1.04, 280, 0.98],
      ["Look, I've got an architecture review at two-thirty, so let's skip the small talk and jump straight into the code.", 1.04, 80, 1.0],
    ],
  },
  ch1_ft_ryan_2: {
    space: 'facetime', pitch: 1.00,
    segs: [
      ['Build a distributed sliding-window rate limiter with burst weights,', 1.01, 300, 0.98],
      ['and get all fourteen concurrency tests green at the bottom.', 1.01, 80, 0.98],
    ],
  },
  ch1_ft_ryan_3: {
    space: 'facetime', pitch: 0.98,
    segs: [
      ['Ten minutes, fifty seconds; first compile, all green?', 0.89, 80, 0.95],
    ],
  },
  ch1_ft_ryan_4: {
    space: 'facetime', pitch: 0.99,
    segs: [
      ['Can I ask—do you have a second monitor propped up to the right of your phone?', 0.95, 440, 0.98],
      ['Since minute three, your eyes kept drifting fifteen degrees up and right.', 0.96, 400, 0.96],
      ['That is the exact eye-line pattern of those invisible A.I. cheating overlays.', 0.94, 80, 0.98],
    ],
  },
  ch1_ft_hero_calm: {
    space: 'intimate', pitch: 0.99,
    segs: [
      ['To my right is the balcony window.', 0.94, 340, 0.96],
      ["I look outside when I'm thinking through edge cases.", 0.94, 420, 0.96],
      ["Give me another problem right now—I'll keep both hands in frame and write it from scratch.", 0.96, 80, 1.0],
    ],
  },
  ch1_ft_hero_rebut: {
    space: 'intimate', pitch: 1.00,
    segs: [
      ['Finishing a medium sliding-window problem in ten minutes', 0.97, 220, 0.98],
      ['counts as cheating at your company?', 0.95, 80, 1.0],
    ],
  },
  ch1_ft_ryan_5: {
    space: 'facetime', pitch: 0.98,
    segs: [
      ['No need for that.', 0.96, 360, 0.94],
      ["I've archived the session recording—we follow a standard evaluation process, and H.R. will follow up by email.", 1.01, 80, 0.94],
    ],
  },
  // S10: Night balcony & downstairs Uncle Zhou garage
  cut_c_1_1_s10_alhambra_empty_0: {
    space: 'balcony', pitch: 0.98,
    segs: [
      ['Beyond the railing is a different city now.', 0.90, 480, 0.90],
      ['Warm neon signs glow down Valley Boulevard,', 0.90, 420, 0.88],
      ['and from under the half-open garage door downstairs, plastic chips clatter between bursts of Cantonese laughter.', 0.91, 90, 0.88],
    ],
  },
  cut_c_1_1_s10_danny_invite_0: {
    space: 'balcony', pitch: 1.00,
    segs: [
      ['Quit freezing out here on the balcony all night, man.', 0.98, 380, 0.98],
      ["Come on, let's head downstairs and play a couple hands of Hold-em.", 0.99, 440, 1.0],
      ['Uncle Joe—the Cantonese building manager on the first floor—cleared out his roll-up garage and clipped green felt over a folding table.', 0.97, 420, 0.96],
      ['One-two blinds, zero rake, toss five bucks in the mooncake tin for herbal tea and sweet red-bean soup.', 0.97, 90, 0.96],
    ],
  },
  cut_c_1_1_s10_danny_invite_1: {
    space: 'balcony', pitch: 0.975,
    segs: [
      ['Beats staring at greyed-out buttons upstairs.', 0.89, 520, 0.88],
      ["Yeah... let's go get some air.", 0.89, 90, 0.86],
    ],
  },
  cut_c_1_1_s10_garage_enter_0: {
    space: 'garage', pitch: 0.97,
    segs: [
      ['Oh, the big engineer down from Silicon Valley, right?', 0.92, 440, 1.0],
      ['Friendly neighborhood garage game here—no rake, no tabs,', 0.92, 380, 0.96],
      ["and there's roast duck and warm red-bean soup on top of the fridge.", 0.92, 420, 0.96],
      ['Pull up a chair, kid. Cards are in the air.', 0.91, 90, 0.98],
    ],
  },
  cut_c_1_1_s10_garage_chen: {
    space: 'garage', pitch: 0.98,
    segs: [
      ['Still sore over the hundreds you donated last week, Dan?', 0.96, 420, 1.0],
      ['Brought a Silicon Valley ringer downstairs for payback tonight?', 0.96, 90, 0.98],
    ],
  },
  // Stage 1-1 Table In-Person Beats
  'stage_1-1-arrive-zhou': {
    space: 'garage', pitch: 0.97,
    segs: [
      ["So you're Danny's friend?", 0.92, 400, 0.98],
      ['A hundred fifty gets you three thousand in chips, cash up front.', 0.92, 420, 0.98],
      ["Herbal tea's still warm—pull up a chair.", 0.91, 90, 0.96],
    ],
  },
  'stage_1-1-arrive-danny': {
    space: 'garage', pitch: 1.00,
    segs: [
      ['Take a breath, Justin.', 0.93, 460, 0.96],
      ["It's a garage game, man, not a Google performance review.", 0.98, 420, 1.0],
      ["These uncles aren't folding top pair to fancy bluffs.", 0.97, 400, 0.98],
      ['And hey, if you forget what beats what, just peek at the notebook.', 0.97, 90, 0.96],
    ],
  },
  'stage_1-1-mid-1': {
    space: 'garage', pitch: 1.00,
    segs: [
      ['There you go.', 0.95, 360, 0.98],
      ["Don't fire three barrels with air at this table.", 0.97, 380, 0.98],
      ["Bet top pair, good kicker—they'll happily pay you off.", 0.96, 90, 0.98],
    ],
  },
  'stage_1-1-mid-2': {
    space: 'garage', pitch: 0.97,
    segs: [
      ['Smart fold when you missed that straight, kid.', 0.92, 420, 0.98],
      ['That guy in the plaid shirt loves talking people into showing their cards.', 0.92, 380, 0.96],
      ['Just sip your tea.', 0.90, 90, 0.94],
    ],
  },
  'stage_1-1-exit-win': {
    space: 'garage', pitch: 1.01,
    segs: [
      ['Saw you cashing out with Uncle Joe!', 1.00, 400, 1.0],
      ["Beats refreshing LinkedIn for another automated rejection, doesn't it?", 0.98, 90, 0.98],
    ],
  },
  'stage_1-1-exit-bust': {
    space: 'balcony', pitch: 0.99,
    segs: [
      ["Zip your jacket up, night wind's chilly.", 0.93, 420, 0.94],
      ['Look, a hundred fifty bought you a real lesson tonight.', 0.94, 400, 0.96],
      ["Let's grab hot congee and talk through that last hand.", 0.94, 90, 0.94],
    ],
  },
  // ==================== Chapter 1-2 Directed Prosody & Acoustics ====================
  cut_c_1_2_savoy_1_0: {
    space: 'garage', pitch: 1.01,
    segs: [
      ["Uncle Joe's garage regulars never stood a chance against your math!", 1.01, 380, 1.0],
      ["This afternoon I'm taking you seven miles down to Commerce—the biggest cardroom on earth.", 0.98, 420, 0.98],
      ['Not a single slot machine in the building, just two hundred and forty green-felt tables as far as you can see.', 0.96, 90, 0.98],
    ],
  },
  cut_c_1_2_savoy_2_0: {
    space: 'intimate', pitch: 0.975,
    segs: [
      ['Damn, I swore I had two twenties in my jacket.', 0.90, 520, 0.90],
      ['Look, truth is, watching you win nine straight nights downstairs got in my head.', 0.91, 460, 0.92],
      ['I snuck over to Commerce four nights this week for five-five cash and chased Dragon Seven at baccarat,', 0.92, 440, 0.90],
      ['wiped out half the checking account before rent auto-debits on the first.', 0.88, 90, 0.84],
    ],
  },
  cut_c_1_2_savoy_2_1: {
    space: 'intimate', pitch: 0.99,
    segs: [
      ["Finish your chicken rice while it's warm—lunch is on me.", 0.93, 380, 0.94],
      ["Let's head back to the apartment first.", 0.92, 90, 0.90],
    ],
  },
  cut_c_1_2_citadel_1_0: {
    space: 'balcony', pitch: 1.01,
    segs: [
      ['See those giant Assyrian palace walls outside the window?', 1.00, 360, 1.0],
      ['Every time I take the Telegraph Road exit, it feels like pulling up to the Colosseum.', 0.98, 440, 0.98],
      ['Hey, thanks again for covering half the rent.', 0.93, 380, 0.94],
      ['Wanna swap ten percent even in the four-hundred deepstack today?', 0.98, 90, 0.98],
    ],
  },
  cut_c_1_2_in_1_0: {
    space: 'garage', pitch: 0.99,
    segs: [
      ['Players, dealers—shuffle up and deal for the four-hundred Weekend Deepstack.', 0.95, 420, 1.0],
      ['Single oversized chip without a verbal raise is a call,', 0.95, 320, 0.98],
      ['and Big Blind Ante begins at Level Three.', 0.94, 90, 0.98],
    ],
  },
  cut_c_1_2_in_1_1: {
    space: 'intimate', pitch: 1.01,
    segs: [
      ['Wait—is that a Viterbi pin on your hoodie?', 0.99, 360, 0.96],
      ["I'm Oliver, sneaking out here on weekend on-call duty.", 0.98, 400, 0.94],
      ['Watch the two guys who just walked over from E-Z Baccarat,', 0.95, 320, 0.92],
      ["they'll limp-call any two cards and never fold top pair.", 0.95, 90, 0.92],
    ],
  },
  cut_c_1_2_out_1_0: {
    space: 'balcony', pitch: 0.985,
    segs: [
      ['Twenty-one straight nights under those chandeliers.', 0.90, 480, 0.92],
      ['First week learning the seven-dollar drop and ante squeezes,', 0.91, 380, 0.94],
      ['second week catching racks of white hundred-dollar chips from baccarat tourists,', 0.91, 440, 0.94],
      ['and by tonight, every graveyard dealer in the building knew my name.', 0.89, 90, 0.96],
    ],
  },
  'stage_1-2-arrive-floor': {
    space: 'garage', pitch: 0.99,
    segs: [
      ['Table twelve, seat one. Eight thousand to start.', 0.96, 360, 0.98],
      ['One oversized chip without a verbal raise is a call, and Big Blind Ante begins at Level Three.', 0.95, 90, 0.98],
    ],
  },
  'stage_1-2-arrive-oliver': {
    space: 'intimate', pitch: 1.01,
    segs: [
      ['Wait, we really drew the same table!', 1.01, 340, 0.98],
      ["My phone's on vibrate for Amazon high-severity alerts, so don't laugh if I sprint into the hallway with my laptop,", 0.99, 360, 0.95],
      ['the early-position limpers are all yours!', 0.99, 90, 0.98],
    ],
  },
  'stage_1-2-mid-1': {
    space: 'garage', pitch: 1.00,
    segs: [
      ['Antes kick in, two guys limp, and here you come with the squeeze from late position.', 0.98, 360, 0.98],
      ["Look who's paying attention!", 0.99, 90, 1.0],
    ],
  },
  'stage_1-2-mid-2': {
    space: 'garage', pitch: 0.99,
    segs: [
      ['Five places paid. We are two eliminations from the money.', 0.94, 380, 0.98],
      ['Please keep your high-denomination chips in view.', 0.94, 90, 0.96],
    ],
  },
  'stage_1-2-exit-win': {
    space: 'garage', pitch: 1.01,
    segs: [
      ['Unreal read on the bubble!', 1.01, 360, 1.0],
      ['He checks the turn capped, and your river bet folds out his two pair.', 0.98, 400, 0.98],
      ['Come try the five-five yellow-chip tables next week—all the white hundred-dollar chips from baccarat sit on the hotel side!', 0.98, 90, 0.98],
    ],
  },
  'stage_1-2-exit-bust': {
    space: 'balcony', pitch: 0.99,
    segs: [
      ['Come get some air.', 0.92, 420, 0.94],
      ['First time in a two-hundred-forty-table room, and you were already squeezing the limpers for those antes.', 0.95, 380, 0.96],
      ["Let's adjust and run it back.", 0.94, 90, 0.94],
    ],
  },
};

