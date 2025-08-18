// models/enquiry.js
module.exports = (sequelize, DataTypes) => {
  const Enquiry = sequelize.define('Enquiry', {
    id: { 
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    customerEmail: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        isEmail: true
      }
    },
    customerName: DataTypes.STRING,
    contactNumber: DataTypes.STRING,
    bike_model: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'The bike model customer is asking about'
    },
    part_category: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Category of bike part (Brakes, Drivetrain, Wheels, etc.)'
    },
    specific_part: {
      type: DataTypes.STRING,
      allowNull: true,
      comment: 'Specific part name if known'
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Customer enquiry message'
    },
    status: {
      type: DataTypes.ENUM('new', 'in_progress', 'resolved', 'closed'),
      defaultValue: 'new'
    },
    priority: {
      type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'),
      defaultValue: 'medium'
    },
    source: {
      type: DataTypes.ENUM('website', 'phone', 'email', 'walk_in'),
      defaultValue: 'website',
      comment: 'How the enquiry was received'
    }
  }, {
    tableName: 'enquiries',
    timestamps: true,
    indexes: [
      {
        fields: ['part_category']
      },
      {
        fields: ['bike_model']
      },
      {
        fields: ['status']
      },
      {
        fields: ['createdAt']
      }
    ]
  });

  Enquiry.associate = (models) => {
    // Optional: Link to Account if you want to track customer enquiries
    Enquiry.belongsTo(models.Account, {
      foreignKey: 'customerEmail',
      targetKey: 'email',
      as: 'customer'
    });
  };

  return Enquiry;
};