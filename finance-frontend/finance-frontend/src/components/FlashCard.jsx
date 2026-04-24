export default function FlashCard({ title, description }) {
  return (
    <div className="flashcard">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
