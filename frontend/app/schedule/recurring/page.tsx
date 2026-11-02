export default function RecurringPage() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>
            <span className="word" style={{ '--i': 0 } as React.CSSProperties}>Recurring</span>
          </h1>
          <p>Manage recurring scheduled events</p>
        </div>
      </header>

      <div className="content">
        <p>Recurring events will be displayed here.</p>
      </div>
    </div>
  )
}
