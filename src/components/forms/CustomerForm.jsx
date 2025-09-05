// Componente CustomerForm - Formulario principal de cliente
import React, { useState, useEffect } from 'react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { countriesConfig } from '../../data/mockData';
import { useValidation } from '../../hooks/useValidation';
import { useScenario } from '../../hooks/useScenario';
import CountryFields from './CountryFields';

const CustomerForm = ({ 
  customer = null, 
  mode = 'create',
  onSave,
  onCancel,
  className = ''
}) => {
  const { getFormState } = useScenario();
  const formState = getFormState();
  
  // Estados locales
  const [selectedCountry, setSelectedCountry] = useState('MX');
  const [personType, setPersonType] = useState('PF'); // PF = Persona Física, PM = Persona Moral
  const [taxConfig, setTaxConfig] = useState('collect'); // collect, collect_with_exemptions, no_collect
  
  // Valores iniciales basados en el modo y escenario
  const getInitialValues = () => {
    if (formState.mode === 'edit' && customer) {
      return {
        name: customer.name || '',
        lastName: customer.lastName || '',
        email: customer.email || '',
        phone: customer.phone || '',
        country: customer.country || 'MX',
        rfc: customer.fiscalData?.rfc || '',
        fiscalZipCode: customer.fiscalData?.fiscalZipCode || '',
        regimenFiscal: customer.fiscalData?.regimenFiscal || '',
        usoCfdi: customer.fiscalData?.usoCfdi || '',
        razonSocial: customer.fiscalData?.razonSocial || '',
        // Dirección
        street: customer.addresses?.[0]?.street || '',
        neighborhood: customer.addresses?.[0]?.neighborhood || '',
        city: customer.addresses?.[0]?.city || '',
        state: customer.addresses?.[0]?.state || '',
        zipCode: customer.addresses?.[0]?.zipCode || '',
        // Dirección fiscal
        useSameAddress: customer.fiscalData?.useSameAddress ?? true,
        fiscalStreet: customer.fiscalData?.fiscalStreet || customer.addresses?.[0]?.street || '',
        fiscalNeighborhood: customer.fiscalData?.fiscalNeighborhood || customer.addresses?.[0]?.neighborhood || '',
        fiscalCity: customer.fiscalData?.fiscalCity || customer.addresses?.[0]?.city || '',
        fiscalState: customer.fiscalData?.fiscalState || customer.addresses?.[0]?.state || '',
        // Notas y etiquetas
        notes: customer.notes || '',
        tags: customer.tags ? customer.tags.join(', ') : '',
        // Marketing
        emailMarketing: customer.marketingConsent?.email || false,
        smsMarketing: customer.marketingConsent?.sms || false,
        whatsappMarketing: customer.marketingConsent?.whatsapp || false,
        // Configuración fiscal
        taxConfig: customer.taxConfig || 'collect'
      };
    }
    return {
      name: '',
      lastName: '',
      email: '',
      phone: '',
      country: 'MX',
      rfc: '',
      fiscalZipCode: '',
      regimenFiscal: '',
      usoCfdi: '',
      razonSocial: '',
      street: '',
      neighborhood: '',
      city: '',
      state: '',
      zipCode: '',
      // Dirección fiscal
      useSameAddress: true,
      fiscalStreet: '',
      fiscalNeighborhood: '',
      fiscalCity: '',
      fiscalState: '',
      // Notas y etiquetas
      notes: '',
      tags: '',
      emailMarketing: false,
      smsMarketing: false,
      whatsappMarketing: false,
      taxConfig: 'collect'
    };
  };

  const {
    values,
    errors,
    touched,
    setValue,
    validateForm,
    getFieldProps,
    isFormValid,
    hasErrors
  } = useValidation(getInitialValues());

  // Actualizar configuración fiscal cuando cambia
  useEffect(() => {
    if (values.taxConfig !== taxConfig) {
      setTaxConfig(values.taxConfig);
    }
  }, [values.taxConfig]);

  // Actualizar país seleccionado cuando cambia
  useEffect(() => {
    if (values.country !== selectedCountry) {
      setSelectedCountry(values.country);
    }
  }, [values.country]);

  // Aplicar errores del escenario si están definidos
  useEffect(() => {
    if (formState.state === 'errors' && formState.errors) {
      // En un caso real, actualizaríamos los errores del hook de validación
      console.log('Aplicando errores del escenario:', formState.errors);
    }
  }, [formState.state, formState.errors]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      const customerData = {
        ...values,
        fiscalData: {
          rfc: values.rfc,
          fiscalZipCode: values.fiscalZipCode,
          regimenFiscal: values.regimenFiscal,
          usoCfdi: values.usoCfdi,
          razonSocial: values.razonSocial,
          personType: personType,
          useSameAddress: values.useSameAddress,
          fiscalStreet: values.useSameAddress ? null : values.fiscalStreet,
          fiscalNeighborhood: values.useSameAddress ? null : values.fiscalNeighborhood,
          fiscalCity: values.useSameAddress ? null : values.fiscalCity,
          fiscalState: values.useSameAddress ? null : values.fiscalState
        },
        fiscalAddress: !values.useSameAddress ? {
          street: values.fiscalStreet,
          neighborhood: values.fiscalNeighborhood,
          city: values.fiscalCity,
          state: values.fiscalState,
          zipCode: values.fiscalZipCode,
          country: values.country
        } : null,
        notes: values.notes,
        tags: values.tags ? values.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0) : [],
        addresses: values.street ? [{
          street: values.street,
          neighborhood: values.neighborhood,
          city: values.city,
          state: values.state,
          zipCode: values.zipCode,
          country: values.country,
          isDefault: true
        }] : [],
        marketingConsent: {
          email: values.emailMarketing,
          sms: values.smsMarketing,
          whatsapp: values.whatsappMarketing
        },
        taxConfig: values.taxConfig
      };
      
      console.log('Guardando cliente:', customerData);
      if (onSave) onSave(customerData);
    }
  };

  const isEditMode = mode === 'edit' || formState.mode === 'edit';
  const shouldShowErrors = formState.state === 'errors';

  return (
    <form onSubmit={handleSubmit} className={className}>
      <div className="space-y-6">
        
        {/* Información básica */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Columna principal (2/3) */}
          <div className="lg:col-span-2 space-y-6">
            <Card title="Información Básica">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Nombre"
                  {...getFieldProps('name')}
                  error={shouldShowErrors ? formState.errors?.name : undefined}
                />
                
                <Input
                  label="Apellidos"
                  {...getFieldProps('lastName')}
                />
                
                <Input
                  label="Correo electrónico"
                  type="email"
                  required
                  {...getFieldProps('email')}
                  error={shouldShowErrors ? formState.errors?.email : undefined}
                />
                
                <Input
                  label="Número de teléfono"
                  type="tel"
                  {...getFieldProps('phone')}
                  placeholder="+52 55 1234 5678"
                  error={shouldShowErrors ? formState.errors?.phone : undefined}
                  helpText="Formato recomendado con código de país"
                />
              </div>
              
              <div className="mt-4">
                <label className="form-label">País</label>
                <select 
                  className="form-input"
                  value={values.country}
                  onChange={(e) => setValue('country', e.target.value)}
                >
                  {Object.entries(countriesConfig).map(([code, config]) => (
                    <option key={code} value={code}>
                      {config.name}
                    </option>
                  ))}
                </select>
              </div>
            </Card>

            {/* Dirección Predeterminada */}
            <Card title="Dirección Predeterminada" subtitle="La dirección principal para envíos de este cliente">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Input
                    label="Calle y número"
                    {...getFieldProps('street')}
                    placeholder="Av. Insurgentes Sur 1234"
                  />
                </div>
                
                <Input
                  label="Colonia/Barrio"
                  {...getFieldProps('neighborhood')}
                  placeholder="Del Valle"
                />
                
                <Input
                  label="Ciudad"
                  {...getFieldProps('city')}
                  placeholder="Ciudad de México"
                />
                
                <Input
                  label="Estado/Provincia"
                  {...getFieldProps('state')}
                  placeholder="CDMX"
                />
                
                <Input
                  label="Código Postal"
                  {...getFieldProps('zipCode')}
                  placeholder="03100"
                />
              </div>
            </Card>

            {/* Información Fiscal */}
            <Card title="Información Fiscal">
              <div className="mb-4">
                <label className="form-label">Tipo de persona</label>
                <div className="flex gap-4 mt-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="personType"
                      value="PF"
                      checked={personType === 'PF'}
                      onChange={(e) => setPersonType(e.target.value)}
                      className="mr-2"
                    />
                    Persona Física
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="personType"
                      value="PM"
                      checked={personType === 'PM'}
                      onChange={(e) => setPersonType(e.target.value)}
                      className="mr-2"
                    />
                    Persona Moral
                  </label>
                </div>
              </div>

              <CountryFields
                country={selectedCountry}
                personType={personType}
                values={values}
                setValue={setValue}
                errors={shouldShowErrors ? formState.errors : {}}
              />
            </Card>

            {/* Configuración Fiscal */}
            <Card title="Configuración Fiscal" subtitle="Define cómo se aplicarán los impuestos a este cliente">
              <div className="space-y-4">
                <div>
                  <label className="form-label mb-3 block">Configuración fiscal</label>
                  <div className="space-y-3">
                    <label className="flex items-start group cursor-pointer">
                      <input
                        type="radio"
                        name="taxConfig"
                        value="collect"
                        checked={values.taxConfig === 'collect'}
                        onChange={(e) => setValue('taxConfig', e.target.value)}
                        className="mt-1 mr-3 flex-shrink-0"
                      />
                      <div className="flex-1">
                        <div className="body-2 font-medium group-hover:text-primary transition-colors">
                          ✓ Recaudar impuestos
                        </div>
                        <div className="body-3 text-muted mt-1">
                          Siempre se aplican impuestos según las reglas fiscales configuradas
                        </div>
                      </div>
                    </label>
                    
                    <label className="flex items-start group cursor-pointer">
                      <input
                        type="radio"
                        name="taxConfig"
                        value="collect_with_exemptions"
                        checked={values.taxConfig === 'collect_with_exemptions'}
                        onChange={(e) => setValue('taxConfig', e.target.value)}
                        className="mt-1 mr-3 flex-shrink-0"
                      />
                      <div className="flex-1">
                        <div className="body-2 font-medium group-hover:text-primary transition-colors">
                          ✓ Recaudar impuestos a menos que se apliquen exenciones
                        </div>
                        <div className="body-3 text-muted mt-1">
                          Se aplican impuestos por defecto, pero se omiten si el cliente califica para alguna exención configurada
                        </div>
                      </div>
                    </label>
                    
                    <label className="flex items-start group cursor-pointer">
                      <input
                        type="radio"
                        name="taxConfig"
                        value="no_collect"
                        checked={values.taxConfig === 'no_collect'}
                        onChange={(e) => setValue('taxConfig', e.target.value)}
                        className="mt-1 mr-3 flex-shrink-0"
                      />
                      <div className="flex-1">
                        <div className="body-2 font-medium group-hover:text-primary transition-colors">
                          No recaudar impuestos
                        </div>
                        <div className="body-3 text-muted mt-1">
                          Nunca se cobran impuestos a este cliente, independientemente de las reglas del producto
                        </div>
                      </div>
                    </label>
                  </div>
                </div>
                
                {/* Información adicional según configuración */}
                {values.taxConfig === 'collect_with_exemptions' && (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="flex items-start">
                      <span className="text-amber-600 mr-2 mt-0.5">⚠️</span>
                      <div className="body-3 text-amber-800">
                        <strong>Nota:</strong> Las exenciones se aplicarán según las reglas configuradas en tu tienda 
                        (ej. ventas internacionales, productos exentos, clientes con documentos fiscales válidos).
                      </div>
                    </div>
                  </div>
                )}
                
                {values.taxConfig === 'no_collect' && (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-start">
                      <span className="text-red-600 mr-2 mt-0.5">🚨</span>
                      <div className="body-3 text-red-800">
                        <strong>Importante:</strong> Este cliente nunca será cobrado con impuestos. 
                        Úsalo solo para exenciones permanentes como ONGs, gobierno o revendedores autorizados.
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {/* Configuración de Marketing */}
            <Card title="Configuración de Marketing" subtitle="Preferencias de comunicación del cliente">
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={values.emailMarketing}
                    onChange={(e) => setValue('emailMarketing', e.target.checked)}
                    className="mr-3"
                  />
                  <span className="body-2">Aceptó recibir correos electrónicos de marketing</span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={values.smsMarketing}
                    onChange={(e) => setValue('smsMarketing', e.target.checked)}
                    className="mr-3"
                  />
                  <span className="body-2">Aceptó recibir SMS de marketing</span>
                </label>
                
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={values.whatsappMarketing}
                    onChange={(e) => setValue('whatsappMarketing', e.target.checked)}
                    className="mr-3"
                  />
                  <span className="body-2">Aceptó recibir WhatsApp de marketing</span>
                </label>
              </div>
            </Card>
          </div>
          
          {/* Columna lateral (1/3) */}
          <div className="space-y-6">
            {/* Notas */}
            <Card title="Notas" subtitle="Las notas son privadas y no se compartirán con el cliente">
              <textarea
                className="form-input min-h-32 resize-y"
                placeholder="Agregar notas sobre este cliente..."
                value={values.notes}
                onChange={(e) => setValue('notes', e.target.value)}
                maxLength={5000}
              />
              <div className="text-right body-3 text-muted mt-1">
                {values.notes.length}/5000
              </div>
            </Card>
            
            {/* Etiquetas */}
            <Card title="Etiquetas" subtitle="Organiza y filtra clientes con etiquetas personalizadas">
              <Input
                label=""
                placeholder="Agregar etiquetas separadas por comas"
                value={values.tags}
                onChange={(e) => setValue('tags', e.target.value)}
                helpText="Ejemplo: VIP, Ciudad de México, Mayorista"
              />
              
              {values.tags && (
                <div className="mt-3">
                  <div className="body-3 text-muted mb-2">Vista previa:</div>
                  <div className="flex flex-wrap gap-2">
                    {values.tags.split(',').map((tag, index) => {
                      const cleanTag = tag.trim();
                      return cleanTag ? (
                        <span 
                          key={index} 
                          className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full"
                        >
                          {cleanTag}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>


      </div>

      {/* Botones de acción */}
      <div className="flex gap-4 mt-8 pt-6 border-t border-gray-200">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          className="flex-1"
        >
          Cancelar
        </Button>
        
        <Button
          type="submit"
          variant="primary"
          disabled={formState.state === 'clean' ? !isFormValid : false}
          className="flex-1"
        >
          {isEditMode ? 'Actualizar Cliente' : 'Guardar Cliente'}
        </Button>
      </div>
    </form>
  );
};

export default CustomerForm;
