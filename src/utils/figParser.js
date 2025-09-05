// Fig Parser - Parser para datos de customer insights y figuras
import { mockCustomers } from '../data/mockCustomers';

// Parse customer data for visualization and insights
export const parseFigData = (customers = mockCustomers) => {
  try {
    return customers.map(customer => ({
      id: customer.id,
      name: customer.name,
      email: customer.email,
      orders: customer.orders?.length || 0,
      totalSpent: customer.orders?.reduce((sum, order) => sum + order.total, 0) || 0,
      location: customer.address?.city || '',
      lastOrderDate: customer.lastOrderDate
    }));
  } catch (error) {
    console.error('Error parsing fig data:', error);
    return [];
  }
};

// Generate customer insights figures
export const generateCustomerFigures = (customers = mockCustomers) => {
  const figures = {
    totalCustomers: customers.length,
    activeCustomers: customers.filter(c => c.orders && c.orders.length > 0).length,
    subscribedCustomers: customers.filter(c => c.emailMarketing?.subscription === 'subscribed').length,
    averageOrderValue: 0,
    topLocations: []
  };

  // Calculate average order value
  const totalRevenue = customers.reduce((sum, customer) => {
    return sum + (customer.orders?.reduce((orderSum, order) => orderSum + order.total, 0) || 0);
  }, 0);
  
  const totalOrders = customers.reduce((sum, customer) => {
    return sum + (customer.orders?.length || 0);
  }, 0);

  figures.averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Get top locations
  const locationCounts = {};
  customers.forEach(customer => {
    const location = customer.address?.city || 'Unknown';
    locationCounts[location] = (locationCounts[location] || 0) + 1;
  });

  figures.topLocations = Object.entries(locationCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([location, count]) => ({ location, count }));

  return figures;
};

// Export default functions
export default {
  parseFigData,
  generateCustomerFigures
};
