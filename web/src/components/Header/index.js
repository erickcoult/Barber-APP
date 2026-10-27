const Header = () => {
  return (
    <header className="container-fluid d-flex justify-content-end">
      <div className="d-flex align-items-center">
        <div className="text-end me-3">
          <span className="d-block m-0 p-0 text-white">Barber</span>
          <small className="m-0 p-0">Gold plan</small>
        </div>
        <img
          src="https://vejasp.abril.com.br/wp-content/uploads/2016/12/enhanced-14386-1407330577-18.png?quality=70&strip=info"
          alt="Image"
        />
        <span className="material-symbols-outlined text-white">keyboard_arrow_down</span>
      </div>
    </header>
  );
};

export default Header;
