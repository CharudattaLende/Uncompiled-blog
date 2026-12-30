import { JournalImage } from "./journal-image";

export function Bookshelf() {
  return <div className="j-strip book-list">
    {[
      ["The Psychology of Money","0857197681"],
      ["Ikigai","0143130722"],
      ["Atomic Habits","0735211299"],
    ].map(([title,isbn]) => <a href={"https://openlibrary.org/isbn/"+isbn} key={isbn}>
      <JournalImage alt="" fallback={title} src={"https://covers.openlibrary.org/b/isbn/"+isbn+"-L.jpg"}/>
      {title}
    </a>)}
  </div>;
}
