import { t } from "./idioma";
import { lazy, Suspense } from "react";
import "./css/Paginas.css";
import "./css/Tablas.css";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CarritoProvider } from "./context/CarritoContext.jsx";
import { DesarrolladorProvider } from "./context/DesarrolladoresContext.jsx";
import { EditoraProvider } from "./context/EditorasContext.jsx";
import { GeneroProvider } from "./context/GenerosContext.jsx";
import { ImagenProvider } from "./context/ImagenesContext.jsx";
import { PlataformaProvider } from "./context/PlataformasContext.jsx";
import { ProductoProvider } from "./context/ProductosContext.jsx";
import { ProductosGenerosProvider } from "./context/ProductosGenerosContext.jsx";
import { RolProvider } from "./context/RolesContext.jsx";
import { UsuarioProvider } from "./context/UsuariosContext.jsx";
import { WishlistProvider } from "./context/WishlistContext.jsx";
import { NoticiaProvider } from "./context/noticiasContext.jsx";
const CUDesarrolladores = lazy(() => import("./pages/crud/CUDesarrolladores"));
const CUEditoras = lazy(() => import("./pages/crud/CUEditoras"));
const CUGeneros = lazy(() => import("./pages/crud/CUGeneros"));
const CUImagenes = lazy(() => import("./pages/crud/CUImagenes"));
const CUPlataformas = lazy(() => import("./pages/crud/CUPlataformas"));
const CUProductos = lazy(() => import("./pages/crud/CUProductos"));
const CUProductosGeneros = lazy(() => import("./pages/crud/CUProductosGeneros"));
const CUUsuarios = lazy(() => import("./pages/crud/CUUsuarios"));
const CrudLogin = lazy(() => import("./pages/crud/CrudLogin"));
const Consultas = lazy(() => import("./pages/crud/Consultas"));
const Dashboard = lazy(() => import("./pages/crud/Dashboard"));
const Desarrolladores = lazy(() => import("./pages/crud/Desarrolladores"));
const Editoras = lazy(() => import("./pages/crud/Editoras"));
const Generos = lazy(() => import("./pages/crud/Generos"));
const Imagenes = lazy(() => import("./pages/crud/Imagenes"));
const Noticias = lazy(() => import("./pages/crud/Noticias"));
const PerfilEmpleado = lazy(() => import("./pages/crud/PerfilEmpleado"));
const Plataformas = lazy(() => import("./pages/crud/Plataformas"));
const Productos = lazy(() => import("./pages/crud/Productos"));
const ProductosGeneros = lazy(() => import("./pages/crud/ProductosGeneros"));
const Usuarios = lazy(() => import("./pages/crud/Usuarios"));
const Ventas = lazy(() => import("./pages/crud/Ventas"));
const CUNoticias = lazy(() => import("./pages/crud/cuNoticias"));
import AboutUs from "./pages/tienda/AboutUs";
import CarritoPage from "./pages/tienda/Carrito";
import Catalogo from "./pages/tienda/Catalogo";
import NoticiasTienda from "./pages/tienda/NoticiasTienda";
import ProductoDetalle from "./pages/tienda/Producto";
import Soporte from "./pages/tienda/Soporte";
import WishlistPage from "./pages/tienda/Wishlist";
import RutaProtegida from "./RutaProtegida";
import RutaAdmin from "./RutaAdmin";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import { Toaster } from "react-hot-toast";
const Metodos = lazy(() => import("./pages/crud/Metodos"));
import TiendaLogin from "./pages/tienda/TiendaLogin";
import Registrarse from "./pages/tienda/Registrarse";
import MiCuenta from "./pages/tienda/MiCuenta";
import CambiarCorreo from "./pages/tienda/CambiarCorreo";
import CambiarContrasena from "./pages/tienda/CambiarContrasena";
import EliminarCuenta from "./pages/tienda/EliminarCuenta";
import MisCompras from "./pages/tienda/MisCompras";
import Checkout from "./pages/tienda/Checkout";

import Recuperar from "./pages/tienda/Recuperar";
function App() {
  return (
    <AuthProvider>
      <NoticiaProvider>
        <GeneroProvider>
          <PlataformaProvider>
            <EditoraProvider>
              <DesarrolladorProvider>
                <ProductoProvider>
                  <ImagenProvider>
                    <UsuarioProvider>
                      <RolProvider>
                        <ProductosGenerosProvider>
                          <WishlistProvider>
                            <CarritoProvider>
                              <BrowserRouter>
                                <Toaster />
                                <Suspense fallback={<p role="status">{t("Cargando…")}</p>}>
                                  <Routes>
                                    <Route
                                      path="/"
                                      element={<Navigate to="/tienda/catalogo" replace />}
                                    ></Route>
                                    <Route path="/crud/login" element={<CrudLogin />}></Route>
                                    <Route element={<RutaProtegida />}>
                                      <Route element={<RutaAdmin />}>
                                        <Route
                                          element={
                                            <Sidebar
                                              tablas={{
                                                usuarios: Usuarios,
                                                productos: Productos,
                                                plataformas: Plataformas,
                                                desarrolladores: Desarrolladores,
                                                editoras: Editoras,
                                                generos: Generos,
                                                imagenes: Imagenes,
                                                noticias: Noticias,
                                                productosgeneros: ProductosGeneros,
                                              }}
                                            />
                                          }
                                        >
                                          <Route
                                            path="/crud"
                                            element={<Navigate to="/crud/dashboard" replace />}
                                          />
                                          <Route
                                            path="/crud/cuentas"
                                            element={<Consultas key="cuentas" cuentas />}
                                          />
                                          <Route
                                            path="/crud/domicilios"
                                            element={<Consultas key="domicilios" />}
                                          />
                                          <Route path="/crud/metodos" element={<Metodos />} />
                                          <Route
                                            path="/crud/tablas"
                                            element={<Navigate to="/crud/noticias" replace />}
                                          ></Route>
                                          <Route path="/crud/dashboard" element={<Dashboard />}></Route>
                                          <Route path="/crud/generos" element={<Generos />}></Route>
                                          <Route path="/crud/imagenes" element={<Imagenes />}></Route>
                                          <Route path="/crud/noticias" element={<Noticias />}></Route>
                                          <Route
                                            path="/crud/productosgeneros"
                                            element={<ProductosGeneros />}
                                          ></Route>
                                          <Route path="/crud/perfil" element={<PerfilEmpleado />}></Route>
                                          <Route path="/crud/plataformas" element={<Plataformas />}></Route>
                                          <Route
                                            path="/crud/desarrolladores"
                                            element={<Desarrolladores />}
                                          ></Route>
                                          <Route path="/crud/editoras" element={<Editoras />}></Route>
                                          <Route path="/crud/productos" element={<Productos />}></Route>
                                          <Route path="/crud/usuarios" element={<Usuarios />}></Route>
                                          <Route path="/crud/ventas" element={<Ventas />}></Route>
                                          <Route path="/crud/noticias/:id" element={<CUNoticias />}></Route>
                                          <Route path="/crud/generos/:id" element={<CUGeneros />}></Route>
                                          <Route
                                            path="/crud/plataformas/:id"
                                            element={<CUPlataformas />}
                                          ></Route>
                                          <Route path="/crud/editoras/:id" element={<CUEditoras />}></Route>
                                          <Route
                                            path="/crud/desarrolladores/:id"
                                            element={<CUDesarrolladores />}
                                          ></Route>
                                          <Route path="/crud/productos/:id" element={<CUProductos />}></Route>
                                          <Route path="/crud/imagenes/:id" element={<CUImagenes />}></Route>
                                          <Route path="/crud/usuarios/:id" element={<CUUsuarios />}></Route>
                                          <Route
                                            path="/crud/productosgeneros/:producto/:genero"
                                            element={<CUProductosGeneros />}
                                          ></Route>
                                          <Route
                                            path="/crud/productosgeneros/crear"
                                            element={<CUProductosGeneros />}
                                          ></Route>
                                          <Route path="/crud/usuarios/crear" element={<CUUsuarios />}></Route>
                                          <Route path="/crud/imagenes/crear" element={<CUImagenes />}></Route>
                                          <Route
                                            path="/crud/productos/crear"
                                            element={<CUProductos />}
                                          ></Route>
                                          <Route path="/crud/noticias/crear" element={<CUNoticias />}></Route>
                                          <Route
                                            path="/crud/desarrolladores/crear"
                                            element={<CUDesarrolladores />}
                                          ></Route>
                                          <Route path="/crud/editoras/crear" element={<CUEditoras />}></Route>
                                          <Route
                                            path="/crud/plataformas/crear"
                                            element={<CUPlataformas />}
                                          ></Route>
                                          <Route path="/crud/generos/crear" element={<CUGeneros />}></Route>
                                        </Route>
                                      </Route>
                                    </Route>
                                    <Route element={<Navbar />}>
                                      <Route path="/tienda/recuperar" element={<Recuperar />} />
                                      <Route path="/tienda/login" element={<TiendaLogin />} />
                                      <Route path="/tienda/registro" element={<Registrarse />} />
                                      <Route path="/tienda/catalogo" element={<Catalogo />} />
                                      <Route path="/tienda/noticias" element={<NoticiasTienda />} />
                                      <Route
                                        path="/tienda/catalogo/producto/:id"
                                        element={<ProductoDetalle />}
                                      />
                                      <Route path="/tienda/sobrenosotros" element={<AboutUs />} />
                                      <Route path="/tienda/soporte" element={<Soporte />} />
                                      <Route element={<RutaProtegida />}>
                                        <Route path="/tienda/carrito" element={<CarritoPage />} />
                                        <Route path="/tienda/wishlist" element={<WishlistPage />} />
                                        <Route path="/tienda/checkout" element={<Checkout />} />
                                        <Route path="/tienda/pedidos" element={<MisCompras />} />
                                        <Route path="/tienda/compras" element={<MisCompras />} />
                                        <Route path="/tienda/cuenta" element={<MiCuenta />} />
                                        <Route path="/tienda/cuenta/correo" element={<CambiarCorreo />} />
                                        <Route
                                          path="/tienda/cuenta/contrasena"
                                          element={<CambiarContrasena />}
                                        />
                                        <Route path="/tienda/cuenta/eliminar" element={<EliminarCuenta />} />
                                      </Route>
                                    </Route>
                                    <Route path="*" element={<Navigate to="/tienda/catalogo" replace />} />
                                  </Routes>
                                </Suspense>
                              </BrowserRouter>
                            </CarritoProvider>
                          </WishlistProvider>
                        </ProductosGenerosProvider>
                      </RolProvider>
                    </UsuarioProvider>
                  </ImagenProvider>
                </ProductoProvider>
              </DesarrolladorProvider>
            </EditoraProvider>
          </PlataformaProvider>
        </GeneroProvider>
      </NoticiaProvider>
    </AuthProvider>
  );
}

export default App;
