module.exports = (sequelize, DataTypes) => {
  return sequelize.define('ProductTextbox', {
    hotspot_number: DataTypes.INTEGER,
    part_name: DataTypes.STRING(255),
    part_number: DataTypes.STRING(50),
    price: DataTypes.DECIMAL(10, 2),
    quantity: {
      type: DataTypes.INTEGER,
      defaultValue: 1
    },
    x_position: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    y_position: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    }
  }, {
    tableName: 'product_textboxes',
    underscored: true,
    timestamps: false
  });
};