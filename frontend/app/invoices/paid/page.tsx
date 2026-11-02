export default function PaidInvoicesPage() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>
            <span className="word" style={{ '--i': 0 } as React.CSSProperties}>Paid</span>
            <span className="word" style={{ '--i': 1 } as React.CSSProperties}> Invoices</span>
          </h1>
          <p>Successfully paid invoices</p>
        </div>
      </header>

      <div className="content">
        <p>Paid invoices will be displayed here.</p>
      </div>
    </div>
  )
}
