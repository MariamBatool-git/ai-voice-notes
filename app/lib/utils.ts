export function formatNoteTitle(noteTitle : string){
   return noteTitle.length > 13 
    ? noteTitle.slice(0, 13) + " ..." 
    : noteTitle;
}