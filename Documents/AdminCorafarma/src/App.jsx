import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { Toaster } from 'sonner'
import Login from './pages/login'
import RegisterAdmin from './pages/registrar'
import Admin from './pages/admin'
import PrivateRoute from './components/PrivateRoute'
import TablaCategorias from './pages/categorias/categorias'
import EditarCategoria from './pages/categorias/editar-categoria'
import FromCategorias from './pages/categorias/fromcategorias'
import TablaProductos from './pages/products/productos'
import EditarProducto from './pages/products/editar-producto'
import FormProductos from './pages/products/crear-producto'
import CreateCampaign from './pages/Campañas/CreateCampaign'
import CrearMarca from './pages/Marcas/crear-marca'
import TablaMarcas from './pages/Marcas/marcas'
import EditarMarca from './pages/Marcas/editar-marca'
import TablaSlider from './pages/banners/tabla-slider'
import CrearBanner from './pages/banners/crear-banner'
import Campanas from './pages/Campañas/campanas'
import Pedidos from './pages/Orders/pedidos'
import Users from './pages/users/users'
import Estadisticas from './pages/Estadisticas/estadisticas'
import UsersTable from './pages/users-Admins/tablaUsers'
import EditUser from './pages/users-Admins/EditUser'
import Emails from './pages/emails/email'
import CreateEmail from './pages/emails/create-email'

function App() {
  const [count, setCount] = useState(0)

  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster richColors position="top-center" />
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<RegisterAdmin />} />

          <Route
            path="/admin"
            element={
              <PrivateRoute permiso="dashboard">
                <Admin />
              </PrivateRoute>
            }
          />
          {/* Categorias */}
          <Route path="/admin/categorias" element={<PrivateRoute permiso="categorias">
            <TablaCategorias />
          </PrivateRoute>} />
          <Route path="/admin/Editar-Categoria/:id" element={<PrivateRoute permiso="categorias">
            <EditarCategoria />
          </PrivateRoute>} />
          <Route path="/admin/Crear-Categorias" element={<PrivateRoute permiso="categorias">
            <FromCategorias />
          </PrivateRoute>} />
          {/* Productos */}

          <Route
            path="/admin/productos"
            element={
              <PrivateRoute permiso="productos">
                <TablaProductos />
              </PrivateRoute>
            }
          />
          <Route path="/admin/editar-producto/:id" element={<PrivateRoute permiso="productos">
            <EditarProducto />
          </PrivateRoute>} />
          <Route path="/admin/Crear-Producto" element={<PrivateRoute permiso="productos">
            <FormProductos />
          </PrivateRoute>} />

          {/*Campañas */}

          <Route path="/admin/crear-campaña" element={<PrivateRoute permiso="campañas">
            <CreateCampaign />
          </PrivateRoute>} />
          <Route path="/admin/campanas" element={<PrivateRoute permiso="campañas">
            <Campanas />
          </PrivateRoute>} />
          <Route path="/admin/editar-campana/:id" element={<PrivateRoute permiso="campañas">
            <CreateCampaign />
          </PrivateRoute>} />
          


          {/*Marcas */}
          <Route path="/admin/crear-marca" element={<PrivateRoute permiso="marcas">
            <CrearMarca />
          </PrivateRoute>} />
          <Route path="/admin/marcas" element={<PrivateRoute permiso="marcas">
            <TablaMarcas />
          </PrivateRoute>} />
          <Route path="/admin/editar-marca/:id" element={<PrivateRoute permiso="marcas">
            <EditarMarca />
          </PrivateRoute>} />
          {/*Marcas */}
          <Route path="/admin/users" element={<PrivateRoute permiso="users">
            <Users />
          </PrivateRoute>} />
          {/*Banners */}
          <Route path='/admin/banners' element={<PrivateRoute permiso="banners">
            <TablaSlider />
          </PrivateRoute>} />
          <Route path='/admin/crear-banner' element={<PrivateRoute permiso="banners">
            <CrearBanner />
          </PrivateRoute>}>

          </Route>
          <Route
            path="/admin/pedidos"
            element={
              <PrivateRoute permiso="pedidos">
                <Pedidos />
              </PrivateRoute>
            }
          />

          <Route
            path="/admin/estadisticas"
            element={
              <PrivateRoute permiso="estadisticas">
                <Estadisticas />
              </PrivateRoute>
            }
          />

          {/* Usuarios Admins */}
          <Route path="/admin/users-admin" element={<PrivateRoute permiso="users-admin"><UsersTable /></PrivateRoute>} />
          <Route path="/admin/editar-user/:id" element={<PrivateRoute permiso="users-admin">
            <EditUser/>
          </PrivateRoute>} />

          {/* Emails */}
          <Route path="/admin/emails" element={<PrivateRoute permiso="estadisticas"><Emails /></PrivateRoute>} />
          <Route path="/admin/crear-email" element={<PrivateRoute permiso="emails">
            <CreateEmail/>
          </PrivateRoute>} />
          <Route path="/admin/editar-email/:id" element={<PrivateRoute permiso="emails">
            <CreateEmail/>
          </PrivateRoute>} />



        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
