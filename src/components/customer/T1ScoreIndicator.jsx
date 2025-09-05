// Componente T1ScoreIndicator - Indicador de score T1
import React from 'react';
import Badge from '../ui/Badge';
import Card from '../ui/Card';
import { formatRelativeDate } from '../../utils/formatters';

const T1ScoreIndicator = ({ customer, className = '' }) => {
  // Mapear score a información visual
  const getScoreInfo = (score) => {
    const scoreMap = {
      high: {
        label: 'Bajo Riesgo',
        description: 'Cliente confiable',
        color: 'success',
        icon: '✅',
        bgColor: 'bg-green-50',
        textColor: 'text-green-700'
      },
      medium: {
        label: 'Riesgo Medio',
        description: 'Cliente normal',
        color: 'warning', 
        icon: '⚠️',
        bgColor: 'bg-yellow-50',
        textColor: 'text-yellow-700'
      },
      low: {
        label: 'Alto Riesgo',
        description: 'Revisar transacciones',
        color: 'error',
        icon: '🚨',
        bgColor: 'bg-red-50',
        textColor: 'text-red-700'
      }
    };
    
    return scoreMap[score] || scoreMap.medium;
  };

  const scoreInfo = getScoreInfo(customer.riskLevel);
  
  // Datos mock de factores de riesgo
  const riskFactors = {
    positive: [
      'Historial de pagos puntuales',
      'Sin contracargos registrados', 
      'Datos verificados',
      'Cliente recurrente'
    ],
    negative: [
      ...(customer.riskLevel === 'high' ? [
        'Contracargos recientes',
        'Pagos rechazados múltiples'
      ] : []),
      ...(customer.riskLevel === 'medium' ? [
        'Datos parcialmente verificados'
      ] : [])
    ],
    neutral: [
      'Cliente con historial normal',
      'Sin incidencias significativas'
    ]
  };

  const lastUpdated = new Date(customer.lastActivity);

  return (
    <Card 
      title="T1Score - Evaluación de Riesgo"
      subtitle="Análisis automático de comportamiento"
      className={className}
      actions={
        <button className="body-3 text-blue-link hover:underline">
          Recalcular
        </button>
      }
    >
      {/* Score principal */}
      <div className={`p-4 rounded-lg mb-4 ${scoreInfo.bgColor}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <span className="text-2xl mr-3">{scoreInfo.icon}</span>
            <div>
              <div className={`subtitle-2 font-bold ${scoreInfo.textColor}`}>
                {scoreInfo.label}
              </div>
              <div className={`body-3 ${scoreInfo.textColor}`}>
                {scoreInfo.description}
              </div>
            </div>
          </div>
          
          <Badge variant={scoreInfo.color} className="text-xs">
            T1Score
          </Badge>
        </div>
      </div>

      {/* Factores de análisis */}
      <div className="space-y-4">
        <div>
          <h4 className="body-2 font-medium text-primary mb-2 flex items-center">
            <span className="mr-2">✅</span>
            Factores Positivos
          </h4>
          <ul className="space-y-1">
            {(customer.riskLevel === 'high' ? [] : riskFactors.positive).map((factor, index) => (
              <li key={index} className="body-3 text-success flex items-center">
                <span className="w-1 h-1 bg-success rounded-full mr-2"></span>
                {factor}
              </li>
            ))}
          </ul>
        </div>

        {riskFactors.negative.length > 0 && (
          <div>
            <h4 className="body-2 font-medium text-primary mb-2 flex items-center">
              <span className="mr-2">⚠️</span>
              Factores de Atención
            </h4>
            <ul className="space-y-1">
              {riskFactors.negative.map((factor, index) => (
                <li key={index} className="body-3 text-error flex items-center">
                  <span className="w-1 h-1 bg-error rounded-full mr-2"></span>
                  {factor}
                </li>
              ))}
            </ul>
          </div>
        )}

        {customer.riskLevel === 'medium' && (
          <div>
            <h4 className="body-2 font-medium text-primary mb-2 flex items-center">
              <span className="mr-2">ℹ️</span>
              Factores Neutros
            </h4>
            <ul className="space-y-1">
              {riskFactors.neutral.map((factor, index) => (
                <li key={index} className="body-3 text-muted flex items-center">
                  <span className="w-1 h-1 bg-gray-400 rounded-full mr-2"></span>
                  {factor}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Información de actualización */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="body-3 text-muted">
            Última evaluación: {formatRelativeDate(lastUpdated.toISOString())}
          </div>
          <div className="body-3 text-muted">
            Versión: v2.1
          </div>
        </div>
      </div>
    </Card>
  );
};

export default T1ScoreIndicator;
