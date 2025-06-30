module.exports = (sequelize, DataTypes) => {
    const Product = sequelize.define('Product', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },
        title: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        price: {
            type: DataTypes.FLOAT,
            allowNull: false
        },
        destination: {
            type: DataTypes.STRING(100)
        },
        hotspots: {
            type: DataTypes.JSON
        },
        lines: {
            type: DataTypes.JSON
        },
        textBoxes: {
            type: DataTypes.JSON
        },
        image: {
            type: DataTypes.STRING // store image file path or URL
        }
    }, {
        tableName: 'products'
    });

    Product.associate = (models) => {
        Product.hasMany(models.CartItem, {
            foreignKey: 'partId',
            as: 'cartItems'
        });
    };


    return Product;
};
