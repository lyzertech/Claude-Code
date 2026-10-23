export default function OverdueInvoicesPage() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>
            <span className="word" style={{ '--i': 0 }}>Overdue</span>
            <span className="word" style={{ '--i': 1 }}> Invoices</span>
          </h1>
          <p>Invoices past their due date</p>
        </div>
      </header>

      <div className="content">
        <p>Overdue invoices will be displayed here.</p>
      </div>
    </div>
  )
}
