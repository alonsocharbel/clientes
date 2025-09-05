// Componente CountryFields - Campos específicos por país
import React from 'react';
import Input from '../ui/Input';

const CountryFields = ({ 
  country, 
  personType, 
  values, 
  setValue, 
  errors = {} 
}) => {
  const renderMexicoFields = () => (
    <div className="space-y-4">
      {/* RFC - Siempre requerido */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="RFC"
          value={values.rfc || ''}
          onChange={(e) => setValue('rfc', e.target.value.toUpperCase())}
          placeholder="ABCD123456EF1"
          error={errors.rfc}
          helpText="Registro Federal de Contribuyentes"
          required={country === 'MX'}
        />
        
        <Input
          label="Código Postal Fiscal"
          value={values.fiscalZipCode || ''}
          onChange={(e) => setValue('fiscalZipCode', e.target.value)}
          placeholder="03100"
          error={errors.fiscalZipCode}
          helpText="Código postal del domicilio fiscal"
          required={country === 'MX'}
        />
      </div>
      
      {/* Razón Social solo para Persona Moral */}
      {personType === 'PM' && (
        <Input
          label="Razón Social"
          value={values.razonSocial || ''}
          onChange={(e) => setValue('razonSocial', e.target.value)}
          placeholder="Empresa SA de CV"
          helpText="Nombre legal de la empresa exactamente como aparece en el SAT"
          required={personType === 'PM'}
        />
      )}
      
      {/* Régimen Fiscal */}
      <div>
        <label className="form-label">Régimen Fiscal</label>
        <select 
          className="form-input"
          value={values.regimenFiscal || ''}
          onChange={(e) => setValue('regimenFiscal', e.target.value)}
          required
        >
          <option value="">Seleccionar régimen fiscal</option>
          {personType === 'PF' ? (
            // Regímenes para Persona Física
            <>
              <option value="612">612 - Personas Físicas con Actividades Empresariales y Profesionales</option>
              <option value="605">605 - Sueldos y Salarios</option>
              <option value="606">606 - Arrendamiento</option>
              <option value="607">607 - Régimen de Enajenación o Adquisición de Bienes</option>
              <option value="608">608 - Demás ingresos</option>
              <option value="610">610 - Residentes en el Extranjero sin Establecimiento Permanente en México</option>
              <option value="611">611 - Ingresos por Dividendos (socios y accionistas)</option>
              <option value="614">614 - Ingresos por intereses</option>
              <option value="616">616 - Sin obligaciones fiscales</option>
              <option value="621">621 - Incorporación Fiscal</option>
              <option value="629">629 - De los Regímenes Fiscales Preferentes y de las Empresas Multinacionales</option>
              <option value="630">630 - Enajenación de acciones en bolsa de valores</option>
            </>
          ) : (
            // Regímenes para Persona Moral
            <>
              <option value="601">601 - General de Ley Personas Morales</option>
              <option value="603">603 - Personas Morales con Fines no Lucrativos</option>
              <option value="609">609 - Consolidación</option>
              <option value="620">620 - Sociedades Cooperativas de Producción que optan por diferir sus ingresos</option>
              <option value="622">622 - Actividades Agrícolas, Ganaderas, Silvicolas y Pesqueras</option>
              <option value="623">623 - Opcionales para Grupos de Sociedades</option>
              <option value="624">624 - Coordinados</option>
              <option value="628">628 - Hidrocarburos</option>
            </>
          )}
        </select>
        <div className="body-3 text-muted mt-1">Régimen fiscal registrado ante el SAT</div>
      </div>
      
      {/* Uso de CFDI */}
      <div>
        <label className="form-label">Uso de CFDI</label>
        <select 
          className="form-input"
          value={values.usoCfdi || ''}
          onChange={(e) => setValue('usoCfdi', e.target.value)}
          required
        >
          <option value="">Seleccionar uso de CFDI</option>
          <option value="G01">G01 - Adquisición de mercancías</option>
          <option value="G02">G02 - Devoluciones, descuentos o bonificaciones</option>
          <option value="G03">G03 - Gastos en general</option>
          <option value="I01">I01 - Construcciones</option>
          <option value="I02">I02 - Mobilario y equipo de oficina por inversiones</option>
          <option value="I03">I03 - Equipo de transporte</option>
          <option value="I04">I04 - Equipo de cómputo y accesorios</option>
          <option value="I05">I05 - Dados, troqueles, moldes, matrices y herramental</option>
          <option value="I06">I06 - Comunicaciones telefónicas</option>
          <option value="I07">I07 - Comunicaciones satelitales</option>
          <option value="I08">I08 - Otra maquinaria y equipo</option>
          <option value="D01">D01 - Honorarios médicos, dentales y gastos hospitalarios</option>
          <option value="D02">D02 - Gastos médicos por incapacidad o discapacidad</option>
          <option value="D03">D03 - Gastos funerales</option>
          <option value="D04">D04 - Donativos</option>
          <option value="D05">D05 - Intereses reales efectivamente pagados por créditos hipotecarios (casa habitación)</option>
          <option value="D06">D06 - Aportaciones voluntarias al SAR</option>
          <option value="D07">D07 - Primas por seguros de gastos médicos</option>
          <option value="D08">D08 - Gastos de transportación escolar obligatoria</option>
          <option value="D09">D09 - Depósitos en cuentas para el ahorro, primas que tengan como base planes de pensiones</option>
          <option value="D10">D10 - Pagos por servicios educativos (colegiaturas)</option>
          <option value="P01">P01 - Por definir</option>
        </select>
        <div className="body-3 text-muted mt-1">Finalidad para la cual el cliente usará el CFDI</div>
      </div>
      
      {/* Dirección Fiscal */}
      <div className="mt-6">
        <div className="border-t pt-6">
          <div className="flex items-center justify-between mb-4">
            <label className="form-label">Dirección Fiscal</label>
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={values.useSameAddress || false}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setValue('useSameAddress', checked);
                  if (checked) {
                    // Copiar dirección de envío a fiscal
                    setValue('fiscalStreet', values.street);
                    setValue('fiscalNeighborhood', values.neighborhood);
                    setValue('fiscalCity', values.city);
                    setValue('fiscalState', values.state);
                  }
                }}
                className="mr-2"
              />
              <span className="body-3">Usar la dirección de envío predeterminada</span>
            </label>
          </div>
          
          {!values.useSameAddress && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="md:col-span-2">
                <Input
                  label="Calle y número"
                  value={values.fiscalStreet || ''}
                  onChange={(e) => setValue('fiscalStreet', e.target.value)}
                  placeholder="Dirección fiscal si es diferente a la de envío"
                />
              </div>
              
              <Input
                label="Colonia/Barrio"
                value={values.fiscalNeighborhood || ''}
                onChange={(e) => setValue('fiscalNeighborhood', e.target.value)}
                placeholder="Colonia"
              />
              
              <Input
                label="Ciudad"
                value={values.fiscalCity || ''}
                onChange={(e) => setValue('fiscalCity', e.target.value)}
                placeholder="Ciudad"
              />
              
              <Input
                label="Estado"
                value={values.fiscalState || ''}
                onChange={(e) => setValue('fiscalState', e.target.value)}
                placeholder="Estado"
              />
            </div>
          )}
          
          {values.useSameAddress && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center">
                <span className="text-green-600 mr-2">✓</span>
                <div className="body-3 text-green-800">
                  Se usará la dirección de envío predeterminada como dirección fiscal
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderBrazilFields = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {personType === 'PF' ? (
        <Input
          label="CPF"
          value={values.cpf || ''}
          onChange={(e) => setValue('cpf', e.target.value)}
          placeholder="123.456.789-10"
          helpText="Cadastro de Pessoas Físicas"
          required={country === 'BR'}
        />
      ) : (
        <>
          <Input
            label="CNPJ"
            value={values.cnpj || ''}
            onChange={(e) => setValue('cnpj', e.target.value)}
            placeholder="12.345.678/0001-90"
            helpText="Cadastro Nacional da Pessoa Jurídica"
            required={country === 'BR'}
          />
          <Input
            label="Razão Social"
            value={values.razonSocial || ''}
            onChange={(e) => setValue('razonSocial', e.target.value)}
            placeholder="Empresa Ltda"
            helpText="Nombre legal de la empresa"
          />
        </>
      )}
    </div>
  );

  const renderColombiaFields = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Input
        label="NIT"
        value={values.nit || ''}
        onChange={(e) => setValue('nit', e.target.value)}
        placeholder="12345678-9"
        helpText="Número de Identificación Tributaria"
      />
      
      {personType === 'PF' && (
        <Input
          label="Cédula"
          value={values.cedula || ''}
          onChange={(e) => setValue('cedula', e.target.value)}
          placeholder="12345678"
          helpText="Cédula de Ciudadanía"
        />
      )}
      
      {personType === 'PM' && (
        <Input
          label="Razón Social"
          value={values.razonSocial || ''}
          onChange={(e) => setValue('razonSocial', e.target.value)}
          placeholder="Empresa SAS"
          helpText="Nombre legal de la empresa"
        />
      )}
    </div>
  );

  const renderArgentinaFields = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Input
        label="CUIT/CUIL"
        value={values.cuit || ''}
        onChange={(e) => setValue('cuit', e.target.value)}
        placeholder="27-12345678-9"
        helpText="Código Único de Identificación Tributaria"
      />
      
      <Input
        label="DNI"
        value={values.dni || ''}
        onChange={(e) => setValue('dni', e.target.value)}
        placeholder="12345678"
        helpText="Documento Nacional de Identidad"
      />
      
      {personType === 'PM' && (
        <div className="md:col-span-2">
          <Input
            label="Razón Social"
            value={values.razonSocial || ''}
            onChange={(e) => setValue('razonSocial', e.target.value)}
            placeholder="Empresa SA"
            helpText="Nombre legal de la empresa"
          />
        </div>
      )}
    </div>
  );

  const renderChileFields = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Input
        label="RUT"
        value={values.rut || ''}
        onChange={(e) => setValue('rut', e.target.value)}
        placeholder="12.345.678-9"
        helpText="Rol Único Tributario"
        required={country === 'CL'}
      />
      
      {personType === 'PM' && (
        <Input
          label="Razón Social"
          value={values.razonSocial || ''}
          onChange={(e) => setValue('razonSocial', e.target.value)}
          placeholder="Empresa SpA"
          helpText="Nombre legal de la empresa"
        />
      )}
    </div>
  );

  const renderFieldsByCountry = () => {
    switch (country) {
      case 'MX':
        return renderMexicoFields();
      case 'BR':
        return renderBrazilFields();
      case 'CO':
        return renderColombiaFields();
      case 'AR':
        return renderArgentinaFields();
      case 'CL':
        return renderChileFields();
      default:
        return (
          <div className="text-center py-4 text-muted">
            <p>Selecciona un país para mostrar los campos fiscales correspondientes</p>
          </div>
        );
    }
  };

  return (
    <div>
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-center">
          <span className="text-blue-600 mr-2">ℹ️</span>
          <div className="body-3 text-blue-800">
            Los campos fiscales se adaptan automáticamente según el país seleccionado.
          </div>
        </div>
      </div>
      
      {renderFieldsByCountry()}
    </div>
  );
};

export default CountryFields;
