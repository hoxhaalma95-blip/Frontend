
function ProductCard({ product, onViewDetails }) {
  return (
    <div className="product-card">

      <img
        src={product.image}
        alt={product.name}
      />

      <div className="product-info">
        <h3>{product.name}</h3>

        <p>€{product.price}</p>

        <button onClick={() => onViewDetails(product)}>
          VIEW DETAILS
        </button>
      </div>

    </div>
  )
}

export default ProductCard
