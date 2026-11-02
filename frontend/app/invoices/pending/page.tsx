export default function PendingInvoicesPage() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>
            <span className="word" style={{ '--i': 0 } as React.CSSProperties}>Pending</span>
            <span className="word" style={{ '--i': 1 } as React.CSSProperties}> Invoices</span>
          </h1>
          <p>Invoices awaiting payment</p>
        </div>
      </header>

      <div className="content">
        <p>Pending invoices will be displayed here.</p>
      </div>
    </div>
  )
}
