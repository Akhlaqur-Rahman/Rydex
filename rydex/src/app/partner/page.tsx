export default function PartnerPage() {
  return (
    <div style={{ padding: "20px" }}>
      <h1>Partner Dashboard</h1>

      <p>Welcome to the Partner Panel</p>

      <ul style={{ marginTop: "20px", lineHeight: "30px" }}>
        <li>
          <a href="/partner/active-ride">Active Ride</a>
        </li>

        <li>
          <a href="/partner/bookings">Bookings</a>
        </li>

        <li>
          <a href="/partner/onboard/vehicle">Vehicle Onboarding</a>
        </li>

        <li>
          <a href="/partner/onboard/documents">Upload Documents</a>
        </li>

        <li>
          <a href="/partner/onboard/bank">Bank Details</a>
        </li>

        <li>
          <a href="/partner/pending-requests">Pending Requests</a>
        </li>
      </ul>
    </div>
  );
}

