export const BillingView = () => (
  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px'}}>
    <div style={{padding: '20px', background: '#646cff', color: 'white', borderRadius: '12px'}}>
      <h3>Current Plan</h3>
      <p style={{fontSize: '24px'}}>$25.00 / mo</p>
    </div>
    <div style={{padding: '20px', background: '#fff', border: '1px solid #ddd', borderRadius: '12px'}}>
      <h3>Next Payment</h3>
      <p>May 15, 2026</p>
    </div>
  </div>
);