import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import Home from './Pages/Home/Home.jsx'
import About from './Pages/About/About.jsx'
import Contact from './Pages/Contact/Contact.jsx'
import Shop from './Pages/Shop/Shop.jsx'
import FAQ from './Pages/FAQ/FAQ.jsx'
import Navbar from './Components/Navbar/Navbar.jsx'
import ProductDetailPage from './Pages/ProductDetails/ProductDetails.jsx'
import PageNotFound from './Pages/PageNotFound/PageNotFound.jsx'
import Checkout from './Pages/Checkout/Checkout.jsx'
import Profile from './Pages/Profile/Profile.jsx'
import Auth from './Pages/Auth/Auth.jsx'
import ProtectedRoute from './Components/ProtectedRoute/ProtectedRoute.jsx'
import { CartProvider } from './Context/CartContext';
import { FavoriteProvider } from './Context/FavoriteContext';
import { AuthProvider } from './Context/AuthContext.jsx';
import AuthModal from './Components/AuthModal/AuthModal.jsx';

const AppContent = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/shop" element={<Shop />} />
      <Route path="/faq" element={<FAQ />} />
      <Route path="/products/:id" element={<ProductDetailPage />} />
      <Route path="/login" element={<Auth mode="signin" />} />
      <Route path="/register" element={<Auth mode="register" />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  )
} 

function App() {
  return (

 <AuthProvider>
    <CartProvider>
      <FavoriteProvider>
        <Router>
          <div className="app-container">
            <Navbar />

            <div className="main-content">
              <AppContent />
            </div>
          </div>
          <AuthModal />
        </Router>
      </FavoriteProvider> 
    </CartProvider>   
 </AuthProvider>
  )
}

export default App