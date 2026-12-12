/* Lines spoken at the ten stations. Chinese captions are available throughout. */
window.NanheLines = (() => {
  const lines = (voice, en, zh) => ({voice, en, zh});
  const leo = (en, zh) => lines('leo', en, zh);
  const guide = (en, zh) => lines('guide', en, zh);
  const staff = (en, zh) => lines('staff', en, zh);
  const stations = {
    gate: {
      intro: [leo('Excuse me. Is this Nanhe Elementary School?', '不好意思，這裡是南和國小嗎？'),
        guide('Yes, it is. I can show you around.', '是的，我可以帶你參觀。'),
        leo('Thanks! Where do we go first?', '謝謝！我們先去哪裡？')],
      finish: leo('Thanks for showing me around. Let’s go past the roundabout and meet Director Lan.', '謝謝你帶我參觀。我們繞過圓環，去找藍主任吧。')
    },
    corridor: {
      intro: [leo('Is the library on the first floor?', '圖書室在一樓嗎？'),
        staff('It’s on the second floor. Start here at the central corridor.', '在二樓。從這裡的中廊出發。')],
      finish: leo('We made it to the library! I can see the books.', '我們到圖書室了！我看到書了。')
    },
    library: {
      intro: [leo('May I borrow a book?', '我可以借一本書嗎？'),
        staff('Of course. Let’s look on the shelf by the door.', '當然可以。我們去門邊的書架看看。')],
      finish: leo('Thank you! I can read this after class.', '謝謝你！我下課後可以讀這本書。')
    },
    butterfly_pavilion: {
      intro: [leo('Look at that butterfly model! What are the two things on its head?', '你看那隻蝴蝶模型！牠頭上的兩根是什麼？'),
        staff('Let’s look closely. We can see its body, its legs, and its wings.', '我們仔細看看。可以看見牠的身體、腳和翅膀。')],
      finish: staff('Here’s your butterfly guide. Now you can look for butterflies in the garden.', '這是你的蝴蝶圖鑑。現在可以去生態園觀察蝴蝶了。')
    },
    butterfly_garden: {
      intro: [leo('Why are the butterflies near the flowers?', '蝴蝶為什麼在花朵旁邊？'),
        staff('They drink nectar from flowers. Let’s mark some flowers on our observation cards.', '牠們會吸食花蜜。我們在觀察卡上記錄幾朵花吧。')],
      finish: guide('I marked the flowers on the cards. The real flowers can stay in the garden.', '我把花朵記在觀察卡上了，真的花就留在生態園裡。')
    },
    farm: {
      intro: [leo('What are we growing at Hetong Farm?', '和童農場種了什麼呢？'),
        staff('There are carrots in this bed and tomatoes over there. Can you help me with lunch?', '這畦是紅蘿蔔，那一畦是番茄。你可以幫我準備午餐嗎？')],
      finish: staff('That’s everything I need. Thank you for helping with lunch!', '我需要的食材都在這裡了。謝謝你來幫忙！')
    },
    playground: {
      intro: [leo('Can we play on the lower playground?', '我們可以在下操場玩嗎？'),
        staff('Sure. Leave some space around you and listen for each instruction.', '可以。先留出一些空間，再聽每個指令。')],
      finish: leo('Nice catch! Let’s take a break.', '接得好！我們休息一下吧。')
    },
    health_center: {
      intro: [leo('I have a headache. Can I sit down?', '我頭痛。我可以坐一下嗎？'),
        staff('Yes. Sit here in the shade and tell me how you feel.', '可以。坐在這裡的陰涼處，告訴我你哪裡不舒服。')],
      finish: staff('Thanks for bringing the supplies. I’ll stay with Leo while he rests.', '謝謝你把用品拿來。Leo 休息時，我會陪著他。')
    },
    classroom: {
      intro: [leo('I’m ready for class, but I forgot my school supplies.', '我準備好上課了，可是我忘了帶文具。'),
        staff('That’s okay. You can borrow what you need from the front desk.', '沒關係。你可以從前面的桌上借用需要的文具。')],
      finish: leo('Thanks for lending me the school supplies. Now I’m ready for class.', '謝謝你借我文具。現在我可以上課了。')
    },
    activity_center: {
      intro: [staff('Welcome, everyone! Our guide is going to tell us about Nanhe Elementary School.', '歡迎大家！我們的小導遊要介紹南和國小。'),
        leo('I loved our tour. Can you tell everyone what we saw today?', '我很喜歡今天的導覽。你可以告訴大家我們今天看到什麼嗎？')],
      finish: staff('Well done! You’re now a Nanhe English tour guide.', '做得好！你現在是南和英語小導遊了。')
    }
  };
  const nav = {
    low: staff('Go straight. Take the stairs to the second floor. Turn left to find the library.', '直走，從中廊樓梯上二樓，左轉就會到圖書室。'),
    mid: staff('Go straight to the stairs in the central corridor. Go up one floor, then turn left.', '直走到中廊樓梯，上樓一層，然後左轉。'),
    high: staff('Start at the south entrance to the corridor. Go up to the second floor, then turn left and stop outside the library.', '從中廊南側入口出發，上二樓後左轉，在圖書室門口停下。')
  };
  const travel = {
    gate: guide('This is the main gate. The roundabout is just ahead.', '這裡是校門，前面就是圓環。'),
    corridor: leo('The central corridor connects the front courtyard to the lower playground.', '中廊連接前庭和下操場。'),
    library: leo('The library is upstairs, on the west side of the corridor.', '圖書室在二樓中廊的西側。'),
    butterfly_pavilion: guide('The butterfly pavilion is just south of Hetong Farm.', '蝴蝶館就在和童農場的南邊。'),
    butterfly_garden: guide('The butterfly garden is in the southwest corner, next to the community center.', '蝴蝶生態園在西南側，緊鄰里民活動中心。'),
    farm: leo('The farm is between the kitchen and the butterfly pavilion.', '農場在廚房和蝴蝶館之間。'),
    playground: guide('This is the lower playground. The steps lead up to the track.', '這是下操場。走上階梯就到上操場。'),
    health_center: guide('The health center is on the first floor, at the west end.', '健康中心在一樓西端。'),
    classroom: leo('These classrooms are on the east side of the central corridor.', '這些教室在中廊東側。'),
    activity_center: guide('The activity center is across from the library, on the east side upstairs.', '活動中心在二樓東側，和圖書室隔著中廊。')
  };
  const extra = {
    welcome: guide('Welcome to Nanhe Elementary School. Let’s meet Leo at the front gate.', '歡迎來到南和國小。我們去校門口找 Leo 吧。'),
    office: staff('Hello! I’m Director Chen. Use the campus map to find your next stop.', '你好，我是陳主任。可以用校園地圖找下一站。'),
    retry: leo('Let’s listen again and try one more time.', '我們再聽一次、再試一次吧。'),
    stairsUp: guide('We’re on the second floor.', '我們到二樓了。'),
    stairsDown: guide('We’re back on the first floor.', '我們回到一樓了。'),
    jump: staff('Jump!', '跳起來！'),
    run: staff('Run!', '跑起來！'),
    catch: staff('Catch the ball!', '接球！')
  };
  const clean = s => s.replace(/\([^)]*[\u3400-\u9fff][^)]*\)/g,'').replace(/[^\p{Script=Latin}\d\s!.,?'’—:-]/gu,' ').replace(/\s+/g,' ').trim();
  return {stations, nav, travel, extra, clean};
})();
