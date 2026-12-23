const c = (title, tip, ...items) => ({ title, tip, items });
export const CHAPTERS = [
  c("Meet the keyboard", "Find the small bumps on F and J. Rest your left index finger on F and your right one on J. Press Space with a thumb.", "fff jjj fff jjj", "fj fj jf jf ff jj", "fjf jfj ffj jjf"),
  c("Home row: left hand", "Fingers rest on A S D F. Return there after every key.", "asdf asdf fdsa", "aa ss dd ff", "sad dad fad add"),
  c("Home row: right hand", "Fingers rest on J K L and the semicolon.", "jkl; jkl; ;lkj", "jj kk ll ;;", "all ask lad; fall;"),
  c("G and H", "Stretch your index fingers inward, then come back.", "fgf jhj fgf jhj", "gas had hag gash", "a glad lad shall dash"),
  c("E and I", "Reach up with your middle fingers.", "ded kik ded kik", "see lie did fee", "he likes a side dish"),
  c("R, U, T and Y", "Your index fingers reach up to the top row.", "frf juj ftf jyj", "true ruler hurry", "the yard is just right"),
  c("W, O, Q and P", "Ring fingers take W and O. Little fingers take Q and P.", "sws lol aqa ;p;", "word post quit pool", "please keep the paper quiet"),
  c("Bottom row", "Reach down, then return to the home row.", "fvf jmj fbf jnj", "dcd k,k sxs l.l aza ;/;", "a brave fox can zigzag, move, and nap."),
  c("Capital letters", "Hold Shift with the little finger of the other hand.", "Aa Ss Jj Kk", "Tom and Riya went to Delhi.", "My name is Sam. I like to read."),
  c("Numbers and symbols", "Reach to the top number row. Look for the highlighted key.", "123 456 7890", "I have 2 cats and 15 books.", "Is it 9:30 now? Yes, it is!"),
  c("Real sentences", "Keep your eyes on the paper, not your hands.",
    "The night was quiet, and the only sound in the room was the tapping of keys.",
    "Practice a little every day. Speed will come once your fingers stop searching.",
    "Rain kept falling on the old roof while she finished the last page of her story."),
];
