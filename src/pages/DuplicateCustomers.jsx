// src/pages/DuplicateCustomers.jsx (FORMATO ANTERIOR v4.1)
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useClusters } from '../hooks/useClusters';
import { useAnchors } from '../hooks/useAnchors';

const DuplicateCustomers = () => {
  const navigate = useNavigate();
  const { clusters, loading, getClustersByStatus } = useClusters();
  const { anchorTypes, getAnchorIcon } = useAnchors();
  const [selectedClusters, setSelectedClusters] = useState([]);
  const [filterByAnchor, setFilterByAnchor] = useState('all');
  const [filterByStatus, setFilterByStatus] = useState('all');

  const fusionableClusters = getClustersByStatus('fusionable');
  const reviewClusters = getClustersByStatus('review');
  const blockedClusters = getClustersByStatus('blocked');

  return (
    <div className="duplicates-page">
      <div className="duplicates-header">
        <div className="header-info">
          <h1 className="text-2xl font-bold text-gray-900">Clientes Fusionables</h1>
          <p className="text-gray-600">
            Solo clusters con anclas detectadas (datos en común)
          </p>
        </div>
        
        <div className="header-stats">
          <div className="stat-card">
            <span className="stat-number text-red-600">{fusionableClusters.length}</span>
            <span className="stat-label">Fusionables</span>
          </div>
          <div className="stat-card">
            <span className="stat-number text-yellow-600">{reviewClusters.length}</span>
            <span className="stat-label">Para revisar</span>
          </div>
          <div className="stat-card">
            <span className="stat-number text-gray-600">{blockedClusters.length}</span>
            <span className="stat-label">Bloqueados</span>
          </div>
        </div>
      </div>

      <div className="duplicates-filters">
        <div className="filters-row">
          <select 
            value={filterByStatus} 
            onChange={(e) => setFilterByStatus(e.target.value)}
            className="filter-select"
          >
            <option value="all">Todos los estados</option>
            <option value="fusionable">Solo fusionables</option>
            <option value="review">Para revisar</option>
            <option value="blocked">Bloqueados</option>
          </select>

          <select 
            value={filterByAnchor} 
            onChange={(e) => setFilterByAnchor(e.target.value)}
            className="filter-select"
          >
            <option value="all">Todas las anclas</option>
            <option value="email">📧 Email exacto</option>
            <option value="phone">📱 Teléfono</option>
            <option value="tax_id">🆔 RFC/CPF/RUT</option>
            <option value="address">🏠 Dirección</option>
            <option value="t1pagos">💳 T1Pagos</option>
            <option value="pos">🏪 POS</option>
          </select>

          <button className="btn-secondary">
            📊 Exportar clusters
          </button>
        </div>
      </div>

      <div className="clusters-table">
        <table className="table">
          <thead>
            <tr>
              <th></th>
              <th>Cluster ID</th>
              <th>Perfiles (n)</th>
              <th>Anclas</th>
              <th>Score</th>
              <th>LTV Combinado</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {clusters.filter(cluster => cluster && cluster.id).map((cluster) => (
              <tr key={cluster.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedClusters.includes(cluster.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedClusters([...selectedClusters, cluster.id]);
                      } else {
                        setSelectedClusters(selectedClusters.filter(id => id !== cluster.id));
                      }
                    }}
                  />
                </td>
                <td>
                  <span className="cluster-id">#{cluster.id}</span>
                </td>
                <td>
                  <div className="profile-count">
                    <span className="count">{cluster.profiles?.length || 0}</span>
                    <span className="canonical">ID Principal: {cluster.canonicalProfile?.id || 'N/A'}</span>
                  </div>
                </td>
                <td>
                  <div className="anchors-display">
                    {(cluster.anchors || []).map((anchor, idx) => (
                      <span key={idx} className="anchor-chip" title={anchor.config?.name}>
                        {anchor.config?.icon || '🔗'}
                      </span>
                    ))}
                    <span className="anchors-count">{cluster.anchors?.length || 0} ancla{cluster.anchors?.length !== 1 ? 's' : ''}</span>
                  </div>
                </td>
                <td>
                  <div className="cluster-score">
                    <span className={`score-value ${cluster.score >= 95 ? 'high' : cluster.score >= 85 ? 'medium' : 'low'}`}>
                      {cluster.score || 0}%
                    </span>
                    <div className="score-bar">
                      <div 
                        className="score-fill" 
                        style={{ width: `${cluster.score || 0}%` }}
                      ></div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="ltv-amount">
                    ${(cluster.combinedLTV || 0).toLocaleString()}
                  </span>
                </td>
                <td>
                  <div className="cluster-status">
                    <span className={`status-badge ${cluster.status || 'unknown'}`}>
                      {cluster.status === 'fusionable' ? 'Fusionable' :
                       cluster.status === 'blocked' ? 'Bloqueado' :
                       cluster.status === 'merged' ? 'Fusionado' :
                       cluster.status === 'dismissed' ? 'Descartado' : 'Desconocido'}
                    </span>
                    {cluster.blockingIssues && cluster.blockingIssues.length > 0 && (
                      <span className="blocking-count">
                        {cluster.blockingIssues.length} bloqueo{cluster.blockingIssues.length !== 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </td>
                <td>
                  <div className="cluster-actions">
                    <button 
                      onClick={() => navigate(`/clusters/${cluster.id}`)}
                      className="btn-sm btn-secondary"
                    >
                      Ver detalles
                    </button>
                    {cluster.status === 'fusionable' && (
                      <button 
                        onClick={() => handleQuickMerge(cluster.id)}
                        className="btn-sm btn-primary"
                      >
                        Fusionar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedClusters.length > 0 && (
        <div className="bulk-cluster-actions">
          <div className="selection-info">
            {selectedClusters.length} clusters seleccionados
          </div>
          <div className="bulk-actions">
            <button 
              onClick={() => handleBulkMerge(selectedClusters)}
              className="btn-primary"
              disabled={selectedClusters.some(id => 
                clusters.find(c => c.id === id)?.status !== 'fusionable'
              )}
            >
              Fusionar lote ({selectedClusters.length})
            </button>
            <button 
              onClick={() => handleBulkDiscard(selectedClusters)}
              className="btn-secondary"
            >
              Descartar seleccionados
            </button>
          </div>
        </div>
      )}
    </div>
  );

  function handleQuickMerge(clusterId) {
    console.log('Fusión rápida del cluster:', clusterId);
    // Navegar al detalle del cluster para fusión
    navigate(`/clusters/${clusterId}`);
  }

  function handleBulkMerge(clusterIds) {
    console.log('Fusión masiva de clusters:', clusterIds);
    // Implementar lógica de fusión masiva
  }

  function handleBulkDiscard(clusterIds) {
    console.log('Descarte masivo de clusters:', clusterIds);
    // Implementar lógica de descarte masivo
  }
};

export default DuplicateCustomers;
