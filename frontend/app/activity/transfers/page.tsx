export default function TransfersPage() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>
            <span className="word" style={{ '--i': 0 } as React.CSSProperties}>Transfers</span>
          </h1>
          <p>View all transfer transactions</p>
        </div>
      </header>

      <div className="content">
        <p>Transfer history will be displayed here.</p>
      </div>
    </div>
  )
}
