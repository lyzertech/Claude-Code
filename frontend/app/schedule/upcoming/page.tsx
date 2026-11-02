export default function UpcomingPage() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>
            <span className="word" style={{ '--i': 0 } as React.CSSProperties}>Upcoming</span>
          </h1>
          <p>View your upcoming scheduled events</p>
        </div>
      </header>

      <div className="content">
        <p>Upcoming events will be displayed here.</p>
      </div>
    </div>
  )
}
