// Página CustomerFormPage - Página de formulario de cliente
import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useScenario } from '../hooks/useScenario';
import CustomerForm from '../components/forms/CustomerForm';
import Button from '../components/ui/Button';

const CustomerFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { getFormState, getFocusCustomer, setFocusCustomerById, clearFocusCustomer } = useScenario();
  const formState = getFormState();
  const customer = getFocusCustomer();
  
  // Inicializar estado según la ruta
  React.useEffect(() => {
    if (id) {
      // Modo edición: cargar cliente
      setFocusCustomerById(id);
    } else {
      // Modo creación: limpiar estado
      clearFocusCustomer();
    }
  }, [id, setFocusCustomerById, clearFocusCustomer]);
  
  const handleSave = (customerData) => {
    console.log('Guardando cliente:', customerData);
    // En una app real, aquí haríamos la llamada a la API
    
    // Simular redirección al cliente guardado
    alert('Cliente guardado exitosamente');
    
    // Redirigir a la lista de clientes o al detalle del cliente
    if (isEditMode && id) {
      navigate(`/customer/${id}`);
    } else {
      navigate('/');
    }
  };

  const handleCancel = () => {
    // Navegar de vuelta a la lista o al detalle del cliente
    if (isEditMode && id) {
      navigate(`/customer/${id}`);
    } else {
      navigate('/');
    }
  };

  const isEditMode = formState.mode === 'edit';
  const pageTitle = isEditMode ? 'Editar Cliente' : 'Nuevo Cliente';
  const breadcrumb = isEditMode ? `← ${customer?.name || 'Cliente'}` : '← Nuevo cliente';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-4 mb-4">
          <Button variant="ghost" size="sm" onClick={handleCancel}>
            {breadcrumb}
          </Button>
        </div>
        
        <div>
          <h1 className="heading-1 text-primary mb-2">{pageTitle}</h1>
          <p className="body-1 text-secondary">
            {isEditMode 
              ? 'Actualiza la información del cliente según sea necesario'
              : 'Completa la información para crear un nuevo cliente en tu tienda'
            }
          </p>
        </div>
      </div>

      {/* Form */}
      <CustomerForm
        customer={customer}
        mode={formState.mode}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
};

export default CustomerFormPage;
