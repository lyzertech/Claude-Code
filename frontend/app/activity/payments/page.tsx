export default function PaymentsPage() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>
            <span className="word" style={{ '--i': 0 } as React.CSSProperties}>Payments</span>
          </h1>
          <p>View all payment transactions</p>
        </div>
      </header>

      <div className="content">
        <p>Payment history will be displayed here.</p>
      </div>
    </div>
  )
}
