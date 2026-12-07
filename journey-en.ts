import { levels, stickers, type Level } from './journey-data';

const faceNames:Record<string,string>={happy:'Happy',sad:'Sad',angry:'Angry',scared:'Scared',tired:'Tired',shy:'Shy',surprised:'Surprised',hungry:'Hungry'};
const facePrompts=[
 ['Look at the face. How does it feel?','Look at the big smile.'],
 ['What feeling do you see on this face?','Tearful eyes may need comfort.'],
 ['Can you name this feeling?','The eyebrows close together are a little clue.'],
 ['How does this face feel right now?','Its eyes are wide, as if looking for safety.'],
 ['What is this face telling us?','Its eyes would like some rest.'],
 ['What gentle feeling do you see?','Meeting new friends can feel a little uncertain.'],
 ['How does someone feel when something happens suddenly?','Its mouth is open in surprise.'],
 ['What might this person need?','Their tummy may need food.'],
 ['This face smiles after playing with friends. How does it feel?','The smile tells us they feel happy.'],
 ['Look at the little tears. How does this face feel?','Tears can come with sadness.'],
];
const stories=[
 ['Sara gave her friend a turn on the swing.','Her friend got a turn she enjoyed.'],
 ['The block tower Omar built fell down.','Omar worked hard building it before it fell.'],
 ['Someone took Layla’s pencil without asking.','It makes sense for Layla to feel upset when her pencil is taken.'],
 ['Sami heard loud thunder at night.','A sudden loud sound can make us look for safety.'],
 ['A day full of play and learning has ended.','After a long day, the body needs rest.'],
 ['Noor entered a new classroom for the first time.','New places can make us feel a little hesitant.'],
 ['Aya found a small gift she did not expect.','Aya did not know there would be a gift.'],
 ['It is lunchtime and Rami’s tummy is rumbling.','A rumbling tummy may mean it wants food.'],
 ['Hind smiled when she heard her friend was coming to visit.','A visit from someone we love can make us happy.'],
 ['Yazan found a colorful box behind the door unexpectedly.','He did not know the box was there.'],
];
const coping=[
 ['I feel angry because my toy broke. What can I do?','Take slow breaths','Throw toys','Push my friend','Breathing slowly helps the body calm down.'],
 ['My friend feels sad today. How can I help?','Ask if they want to talk','Laugh at them','Leave without asking','A gentle question lets your friend know they are not alone.'],
 ['A loud sound scares me. What can I do?','Go to a trusted grown-up','Hide alone for a long time','Shout at everyone','A trusted grown-up can help you feel safe.'],
 ['I am tired after playing. What does my body need?','Rest for a little while','Play without stopping','Run faster','Rest gives the body time to recharge.'],
 ['I am hungry before the next activity. What can I ask for?','A nourishing snack','Stay quiet even though I am hungry','Take someone else’s food','You can ask the person caring for you for food.'],
 ['I feel shy with new children. What is one small step?','Wave or say hello','Force myself to talk a lot','Say something hurtful','A little hello is a lovely start, and enough.'],
 ['Something surprised me and my heart is beating fast. What can I do?','Pause and look around calmly','Run without looking','Throw what I am holding','Pausing helps you understand what happened.'],
 ['I am proud of my drawing. How can I share my joy?','Show it kindly to someone I love','Tear up other drawings','Shout until everyone notices','You can share joy without hurting others.'],
 ['Waiting in line bothers me. What could help?','Breathe and wait for my turn','Cut in front of everyone','Shout at my friends','A calm breath can help until your turn comes.'],
 ['My friend is happy about succeeding. How can I share that feeling?','Say well done','Make fun of them','Hide their things','Kind words let you share your friend’s joy.'],
];
const sequences=[
 ['The game ended and I felt upset.','Notice how I feel','Take a calm breath','Choose what helps me'],
 ['Thunder scared me.','Notice that I am afraid','Breathe slowly','Go to a trusted grown-up'],
 ['My block tower fell and I felt angry.','Notice my anger','Relax my hands','Ask for help or rebuild'],
 ['I felt hungry before lunch.','Notice my rumbling tummy','Name my hunger','Ask for food'],
 ['I felt shy in a new class.','Notice my shyness','Pause and breathe','Try saying hello'],
 ['I did not feel safe in the dark.','Notice my fear','Breathe calmly','Tell a trusted grown-up'],
 ['I yawned after a long day.','Notice I am tired','Pause my play','Rest in a quiet place'],
 ['A lovely surprise appeared.','Notice the surprise','Take time to understand it','Share my story with a friend'],
 ['I lost my hat in the park.','Notice my worry','Breathe and think where I saw it','Ask for help looking'],
 ['I drew a flower and felt happy.','Notice my joy','Look at what I made','Share the drawing with someone I love'],
];
const titles=[
 ['Recognizing feelings','Look at the faces and choose the feeling'],
 ['Social stories','Small stories, big feelings'],
 ['Listening to feelings','Listen to the melody and match a face'],
 ['Caring for feelings','Every feeling has a gentle way to care for it'],
 ['Story sequences','Put the three cards in order'],
];
export const englishLevels:Level[]=levels.map((level,li)=>({
 ...level,title:titles[li][0],subtitle:titles[li][1],
 questions:level.questions.map((q,i)=>{
  if(li===0)return {...q,prompt:facePrompts[i][0],hint:facePrompts[i][1],options:q.options.map(o=>({...o,text:faceNames[o.id]}))};
  if(li===1)return {...q,prompt:'How might the person in this story feel?',scene:stories[i][0],hint:stories[i][1],options:q.options.map(o=>({...o,text:faceNames[o.id]}))};
  if(li===2)return {...q,prompt:i===8?'Listen to the new melody rising lightly. Which face matches?':i===9?'Listen to the new slow melody. Which face matches?':'Listen to the melody, then choose the face that fits best.',hint:i===8?'The melody rises lightly, like a happy moment.':i===9?'The melody falls slowly. Think of a face that needs comfort.':'Listen again. Does it sound quick, calm, or hesitant?',options:q.options.map(o=>({...o,text:faceNames[o.id]}))};
  if(li===3)return {...q,prompt:coping[i][0],hint:coping[i][4],options:q.options.map((o,j)=>({...o,text:coping[i][j+1]}))};
  if(li===4)return {...q,prompt:'Tap the cards in the right order.',scene:sequences[i][0],hint:'Start by noticing the feeling, give your body a moment, then choose what helps.',options:q.options.map((o,j)=>({...o,text:sequences[i][j+1]}))};
  return q;
 })
}));
const stickerNames:Record<string,string>={
 '1-5':'Friendly bear','1-10':'Calm butterfly','2-5':'Gentle cat','2-10':'Rainbow',
 '3-5':'Little chick','3-10':'Playful dolphin','4-5':'Peaceful panda','4-10':'Sunflower',
 '5-5':'Friendly fox','5-10':'Steady turtle'
};
export const englishStickers:typeof stickers=Object.fromEntries(Object.entries(stickers).map(([key,value])=>[key,{...value,name:stickerNames[key]}]));