module.exports = (sequelize, DataTypes) => {
  return sequelize.define('ProductColor', {
    color: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    image_path: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    is_main: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  }, {
    tableName: 'product_colors',
    underscored: true,
    timestamps: false
  });
};