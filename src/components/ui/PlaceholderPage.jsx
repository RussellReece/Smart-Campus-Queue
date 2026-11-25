import PageHeader from './PageHeader.jsx'
import Card from './Card.jsx'

function PlaceholderPage({ title, description }) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <Card>
        <p style={{ margin: 0, fontWeight: 600 }}>Halaman dalam pengembangan</p>
      </Card>
    </>
  )
}

export default PlaceholderPage
