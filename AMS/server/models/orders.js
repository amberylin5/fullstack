// models/order.js
module.exports = (sequelize, DataTypes) => {
  const Order = sequelize.define('Order', {
    id: { 
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    orderGroupId: {
      type: DataTypes.STRING,
      allowNull: false
    },
    // Customer Info (header fields)
    email: DataTypes.STRING,
    firstName: DataTypes.STRING,
    lastName: DataTypes.STRING,
    contactNumber: DataTypes.STRING,
    zipCode: DataTypes.STRING,
    status: {
      type: DataTypes.ENUM('pending', 'completed', 'cancelled'),
      defaultValue: 'pending'
    },
    
    // Item Info (repeating for each product)
    partId: DataTypes.INTEGER,
    quantity: DataTypes.INTEGER,
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: 'Price at time of order'
    },
    discount: DataTypes.FLOAT,
    orderDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    isRfq: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    rfqStatus: {
      type: DataTypes.ENUM('pending', 'quoted', 'rejected'),
      defaultValue: 'pending',
      allowNull: true
    },
    quotedPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    adminNotes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    // Virtual field for product name
    partName: {
      type: DataTypes.VIRTUAL,
      get() {
        return this.part ? this.part.partName : null;
      }
    }
  }, {
    tableName: 'orders',
    timestamps: true
  });

  Order.associate = (models) => {
    Order.belongsTo(models.Part, {
      foreignKey: 'partId',
      as: 'part'
    });
    
    Order.belongsTo(models.Account, {
      foreignKey: 'email',
      targetKey: 'email',
      as: 'customer'
    });
  };

  return Order;
};
