export type Emotion = 'happy'|'sad'|'angry'|'scared'|'tired'|'shy'|'surprised'|'hungry';
export type Choice = {id:string;text:string;icon?:string};
export type Question = {prompt:string;answer:string;options:Choice[];hint:string;art?:string;scene?:string;sound?:Emotion;soundVariant?:boolean;sequence?:boolean};
export type Level = {title:string;icon:string;subtitle:string;questions:Question[]};
const faces:Record<Emotion,Choice>={
 happy:{id:'happy',text:'سعيد',icon:'😊'},sad:{id:'sad',text:'حزين',icon:'😢'},angry:{id:'angry',text:'غاضب',icon:'😠'},scared:{id:'scared',text:'خائف',icon:'😨'},tired:{id:'tired',text:'تعبان',icon:'😴'},shy:{id:'shy',text:'خجول',icon:'☺️'},surprised:{id:'surprised',text:'متفاجئ',icon:'😮'},hungry:{id:'hungry',text:'جائع',icon:'😋'}
};
const faceKeys=Object.keys(faces) as Emotion[];
const emotionQ:{emotion:Emotion;prompt:string;hint:string}[]=[
 {emotion:'happy',prompt:'انظر إلى الوجه. كيف يشعر؟',hint:'انظر إلى الابتسامة الكبيرة.'},
 {emotion:'sad',prompt:'ما الشعور الذي تراه على هذا الوجه؟',hint:'قد تحتاج العينان الدامعتان إلى مواساة.'},
 {emotion:'angry',prompt:'هل تستطيع تسمية هذا الشعور؟',hint:'الحاجبان القريبان من بعضهما دليل صغير.'},
 {emotion:'scared',prompt:'كيف يشعر هذا الوجه الآن؟',hint:'عيناه مفتوحتان وكأنه يبحث عن الأمان.'},
 {emotion:'tired',prompt:'ما الذي يقوله هذا الوجه؟',hint:'عيناه تريدان بعض الراحة.'},
 {emotion:'shy',prompt:'ما الشعور اللطيف الذي تراه؟',hint:'قد يشعر بالتردد حين يقابل أصدقاء جددًا.'},
 {emotion:'surprised',prompt:'ماذا يشعر عندما يحدث شيء فجأة؟',hint:'فمه مفتوح من الدهشة.'},
 {emotion:'hungry',prompt:'ما الذي قد يحتاجه صاحب هذا الوجه؟',hint:'قد يحتاج بطنه إلى طعام.'},
 {emotion:'happy',prompt:'هذا الوجه يبتسم بعد اللعب مع الأصدقاء. ما شعوره؟',hint:'الابتسامة تخبرنا أنه فرح.'},
 {emotion:'sad',prompt:'انظر إلى الدموع الصغيرة. ماذا يشعر هذا الوجه؟',hint:'الدموع قد ترافق شعور الحزن.'}
];
const stories:{scene:string;emotion:Emotion;icon:string;hint:string}[]=[
 {scene:'أعطت سارة صديقتها دورًا على الأرجوحة.',emotion:'happy',icon:'🛝',hint:'حصلت الصديقة على دور تحبه.'},
 {scene:'سقط برج المكعبات الذي بناه عمر.',emotion:'sad',icon:'🧱',hint:'تعب عمر في البناء ثم سقط البرج.'},
 {scene:'أخذ أحدهم قلم ليلى دون أن يسألها.',emotion:'angry',icon:'🖍️',hint:'من الطبيعي أن تنزعج ليلى عندما يؤخذ قلمها.'},
 {scene:'سمع سامي صوت رعد قوي في الليل.',emotion:'scared',icon:'⛈️',hint:'الصوت العالي المفاجئ قد يجعلنا نبحث عن الأمان.'},
 {scene:'انتهى يوم مليء باللعب والتعلم.',emotion:'tired',icon:'🌙',hint:'بعد يوم طويل يحتاج الجسم إلى الراحة.'},
 {scene:'دخلت نور صفًا جديدًا لأول مرة.',emotion:'shy',icon:'🏫',hint:'الأماكن الجديدة قد تجعلنا نتردد قليلًا.'},
 {scene:'وجدت آية هدية صغيرة لم تتوقعها.',emotion:'surprised',icon:'🎁',hint:'لم تكن آية تعرف أن هناك هدية.'},
 {scene:'حان وقت الغداء وبطن رامي يقرقر.',emotion:'hungry',icon:'🥪',hint:'قرقرة البطن قد تعني أنه يريد الطعام.'},
 {scene:'ابتسمت هند عندما سمعت أن صديقتها ستزورها.',emotion:'happy',icon:'🏡',hint:'زيارة شخص نحبه قد تجعلنا فرحين.'},
 {scene:'وجد يزن صندوقًا ملونًا خلف الباب ولم يكن يتوقعه.',emotion:'surprised',icon:'📦',hint:'لم يكن يعرف أن الصندوق هناك.'}
];
const coping:{prompt:string;correct:string;other:[string,string];icon:string;hint:string}[]=[
 {prompt:'أشعر بالغضب لأن لعبتي انكسرت. ماذا أفعل؟',correct:'آخذ أنفاسًا بطيئة',other:['أرمي الألعاب','أدفع صديقي'],icon:'🌬️',hint:'التنفس ببطء يساعد الجسم على الهدوء.'},
 {prompt:'صديقي حزين اليوم. كيف أساعده؟',correct:'أسأله إن كان يريد الكلام',other:['أضحك عليه','أتركه وحده دون سؤال'],icon:'🤝',hint:'السؤال بلطف يُشعر صديقك أنه ليس وحده.'},
 {prompt:'أشعر بالخوف من صوت قوي. ماذا أفعل؟',correct:'أذهب إلى شخص كبير أثق به',other:['أختبئ وحدي طويلًا','أصرخ في وجه الجميع'],icon:'🏠',hint:'يمكن للشخص الكبير الموثوق أن يساعدك على الشعور بالأمان.'},
 {prompt:'أنا تعبان بعد اللعب. ماذا يحتاج جسمي؟',correct:'أرتاح قليلًا',other:['ألعب بلا توقف','أجري أسرع'],icon:'🛏️',hint:'الراحة تعطي الجسم وقتًا ليستعيد نشاطه.'},
 {prompt:'أنا جائع قبل النشاط القادم. ماذا أطلب؟',correct:'وجبة خفيفة مفيدة',other:['أبقى صامتًا رغم الجوع','آخذ طعام غيري'],icon:'🍎',hint:'يمكنك أن تطلب طعامًا من الشخص الذي يرعاك.'},
 {prompt:'أشعر بالخجل مع أطفال جدد. ما الخطوة الصغيرة؟',correct:'ألوّح لهم أو أقول مرحبًا',other:['أجبر نفسي على الكلام كثيرًا','أقول لهم كلامًا جارحًا'],icon:'👋',hint:'التحية الصغيرة بداية جميلة وكافية.'},
 {prompt:'فاجأني شيء وجعل قلبي يدق بسرعة. ماذا أفعل؟',correct:'أتوقف وأنظر حولي بهدوء',other:['أجري دون أن أنظر','أرمي ما في يدي'],icon:'💭',hint:'التوقف لحظة يساعدك على فهم ما حدث.'},
 {prompt:'أنا سعيد برسمتي. كيف أشارك فرحتي؟',correct:'أريها لمن أحب بلطف',other:['أمزق رسومات الآخرين','أصرخ حتى ينتبه الجميع'],icon:'🎨',hint:'يمكنك مشاركة فرحتك دون إيذاء الآخرين.'},
 {prompt:'ضايقني الانتظار في الطابور. ماذا قد يساعدني؟',correct:'أتنفس وأنتظر دوري',other:['أتجاوز الجميع','أصرخ في أصدقائي'],icon:'⏳',hint:'يمكن أن يساعدك نفس هادئ حتى يأتي دورك.'},
 {prompt:'فرح صديقي بنجاحه. كيف أشاركه الشعور؟',correct:'أقول له أحسنت',other:['أسخر منه','أخفي أدواته'],icon:'🌟',hint:'كلمة لطيفة تشارك صديقك فرحته.'}
];
const sequences:{scene:string;steps:[string,string,string];icon:string}[]=[
 {scene:'انتهت اللعبة وشعرت بالضيق.',steps:['ألاحظ شعوري','آخذ نفسًا هادئًا','أختار ما يساعدني'],icon:'🎲'},
 {scene:'أخافني صوت الرعد.',steps:['أعرف أنني خائف','أتنفس ببطء','أذهب إلى شخص كبير موثوق'],icon:'⛈️'},
 {scene:'سقط برج المكعبات وشعرت بالغضب.',steps:['ألاحظ غضبي','أهدئ يدي','أطلب المساعدة أو أعيد البناء'],icon:'🧱'},
 {scene:'شعرت بالجوع قبل الغداء.',steps:['ألاحظ قرقرة بطني','أسمي شعوري بالجوع','أطلب طعامًا'],icon:'🥪'},
 {scene:'شعرت بالخجل في صف جديد.',steps:['ألاحظ خجلي','أتوقف وأتنفس','أجرب قول مرحبًا'],icon:'🏫'},
 {scene:'لم أشعر بالأمان في الظلام.',steps:['ألاحظ خوفي','أتنفس بهدوء','أخبر شخصًا كبيرًا أثق به'],icon:'🌙'},
 {scene:'تثاءبت بعد يوم طويل.',steps:['ألاحظ تعبي','أتوقف عن اللعب قليلًا','أرتاح في مكان هادئ'],icon:'🛏️'},
 {scene:'ظهرت مفاجأة جميلة.',steps:['ألاحظ المفاجأة','آخذ وقتي لأفهمها','أشارك قصتي مع صديق'],icon:'🎁'},
 {scene:'ضاعت قبعتي في الحديقة.',steps:['ألاحظ قلقي','أتنفس وأفكر أين رأيتها','أطلب المساعدة في البحث'],icon:'🧢'},
 {scene:'نجحت في رسم زهرة وشعرت بالفرح.',steps:['ألاحظ فرحتي','أنظر إلى ما رسمت','أشارك الرسم مع من أحب'],icon:'🌼'}
];
const optionsFor=(answer:Emotion,index:number)=>{const others=faceKeys.filter(e=>e!==answer);return [faces[answer],faces[others[(index*2)%others.length]],faces[others[(index*2+3)%others.length]]]};
export const levels:Level[]=[
 {title:'التعرف على المشاعر',icon:'🎭',subtitle:'تأمل الوجوه واختر الشعور المناسب',questions:emotionQ.map((q,i)=>({prompt:q.prompt,answer:q.emotion,options:optionsFor(q.emotion,i),hint:q.hint,art:faces[q.emotion].icon}))},
 {title:'المواقف الاجتماعية',icon:'📖',subtitle:'قصص صغيرة ومشاعر كبيرة',questions:stories.map((s,i)=>({prompt:'كيف قد يشعر صاحب هذه القصة؟',answer:s.emotion,options:optionsFor(s.emotion,i),hint:s.hint,art:s.icon,scene:s.scene}))},
 {title:'التمييز السمعي',icon:'🎧',subtitle:'استمع إلى النغمة وطابقها مع الوجه',questions:([...faceKeys,'happy','sad'] as Emotion[]).map((e,i)=>({prompt:i===8?'استمع إلى النغمة الجديدة التي ترتفع بخفة. أي وجه يناسبها؟':i===9?'استمع إلى النغمة الجديدة البطيئة. أي وجه يناسبها؟':'استمع إلى النغمة، ثم اختر الوجه الأقرب إليها.',answer:e,options:optionsFor(e,i),hint:i===8?'النغمة ترتفع بخفة، مثل لحظة فرح.':i===9?'النغمة تهبط ببطء؛ فكر في الوجه الذي يحتاج مواساة.':'استمع مجددًا. هل تبدو النغمة سريعة أو هادئة أو مترددة؟',sound:e,soundVariant:i>=8,art:'🎵'}))},
 {title:'تنظيم المشاعر والتفكير',icon:'💡',subtitle:'لكل شعور طريقة لطيفة للعناية به',questions:coping.map((c,i)=>({prompt:c.prompt,answer:`good${i}`,options:[{id:`good${i}`,text:c.correct},{id:`other${i}a`,text:c.other[0]},{id:`other${i}b`,text:c.other[1]}],hint:c.hint,art:c.icon}))},
 {title:'ترتيب تسلسل القصة',icon:'🧩',subtitle:'رتّب البطاقات الثلاث من البداية للنهاية',questions:sequences.map(s=>({prompt:'اضغط البطاقات بالترتيب الصحيح.',answer:'1,2,3',options:s.steps.map((text,i)=>({id:String(i+1),text})),hint:'ابدأ بملاحظة الشعور، ثم امنح جسمك لحظة، وبعدها اختر ما يساعدك.',scene:s.scene,art:s.icon,sequence:true}))},
];
export const stickers:Record<string,{icon:string;name:string}>={
 '1-5':{icon:'🐻',name:'الدب الودود'},'1-10':{icon:'🦋',name:'الفراشة الهادئة'},
 '2-5':{icon:'🐱',name:'القطة اللطيفة'},'2-10':{icon:'🌈',name:'قوس الألوان'},
 '3-5':{icon:'🐣',name:'الكتكوت الصغير'},'3-10':{icon:'🐬',name:'الدلفين المرح'},
 '4-5':{icon:'🐼',name:'الباندا الهادئ'},'4-10':{icon:'🌻',name:'زهرة الشمس'},
 '5-5':{icon:'🦊',name:'الثعلب الصديق'},'5-10':{icon:'🐢',name:'السلحفاة المثابرة'}
};
export function shuffle<T>(array:T[]):T[]{const copy=[...array];for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy}