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
            allowNull: true,
            set(value) {
                // Convert array/object to string before saving
                if (Array.isArray(value)) {
                    this.setDataValue('description', value.join('\n'));
                } else if (typeof value === 'object' && value !== null) {
                    this.setDataValue('description', JSON.stringify(value));
                } else {
                    this.setDataValue('description', value);
                }
            },
            validate: {
                isString(value) {
                    if (value !== null && typeof value !== 'string') {
                        throw new Error('Description must be a string');
                    }
                }
            }
        },
        price: {
            type: DataTypes.FLOAT,
            allowNull: true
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
    Product.hasMany(models.Part, {
        foreignKey: 'productId',
        as: 'parts'
    });
    };

    return Product;
};
