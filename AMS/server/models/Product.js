module.exports = (sequelize, DataTypes) => {
    const Product = sequelize.define('Product', {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true
        },
        title: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        destination: {
            type: DataTypes.STRING(50),
            allowNull: false
        },
        displacement: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        year: {
            type: DataTypes.INTEGER,
            allowNull: true
        },
        model_code: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        color_code: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        image_path: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        created_at: {
            type: DataTypes.DATE,
            defaultValue: DataTypes.NOW
        }
    }, {
        tableName: 'products',
        timestamps: false,
        underscored: true
    });

    Product.associate = (models) => {
        Product.hasMany(models.ProductColor, {
            foreignKey: 'product_id',
            as: 'colors'
        });
        
        Product.hasMany(models.ProductHotspot, {
            foreignKey: 'product_id',
            as: 'hotspots'
        });
        
        Product.hasMany(models.ProductLine, {
            foreignKey: 'product_id',
            as: 'lines'
        });
        
        Product.hasMany(models.ProductTextbox, {
            foreignKey: 'product_id',
            as: 'textboxes'
        });

        Product.hasMany(models.CartItem, {
            foreignKey: 'partId',
            as: 'cartItems'
        });
    };

    return Product;
};