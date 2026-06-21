export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <div className="footer-logo">⚡ ТехноМаркет</div>
          <p className="footer-text">
            Информационная система интернет-магазина бытовой техники.<br />
            Учебная практика (технологическая), МТУСИ, 2026.
          </p>
        </div>
        <div className="footer-col">
          <b>Покупателям</b>
          <span>Каталог товаров</span>
          <span>Доставка и оплата</span>
          <span>Гарантия</span>
        </div>
        <div className="footer-col">
          <b>Контакты</b>
          <span>8 800 000-00-00</span>
          <span>info@technomarket.ru</span>
          <span>Москва, ул. Авиамоторная, 8</span>
        </div>
      </div>
    </footer>
  )
}
