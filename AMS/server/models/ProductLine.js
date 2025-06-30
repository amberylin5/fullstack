module.exports = (sequelize, DataTypes) => {
  return sequelize.define('ProductLine', {
    start_x: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    start_y: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    end_x: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    end_y: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    color: {
      type: DataTypes.STRING(20),
      defaultValue: '#E21E27'
    }
  }, {
    tableName: 'product_lines',
    underscored: true,
    timestamps: false
  });
};