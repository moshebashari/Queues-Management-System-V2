const { sequelize } = require('../utils/database');
const bcrypt = require('bcrypt');

const ROLE_OPTIONS = ['admin', 'employee', 'client'];

module.exports = (s, DataTypes) => {
    const User = sequelize.define('User', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        businessId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'business_shops',
                key: 'id'
            },
            onUpdate: 'CASCADE',
            onDelete: 'CASCADE',
        },
        fullName: {
            type: DataTypes.STRING(20),
            allowNull: false,
        },
        username: {
            type: DataTypes.STRING(20),
            allowNull: true,
        },
        phoneNumber: {
            allowNull: false,
            type: DataTypes.STRING(10),
        },
        status: {
            type: DataTypes.ENUM('pending', 'active'),
            defaultValue: 'active',
            allowNull: false
        },
        role: {
            allowNull: false,
            type: DataTypes.STRING(10),
            defaultValue: 'client',
            validate: {
                isIn: {
                    args: [ROLE_OPTIONS],
                    msg: 'Role has to be one of the following: admin, employee, client'
                }
            }
        },
        password: {
            allowNull: true,
            type: DataTypes.STRING,
            set(value) {
                const saltRounds = 10;
                const hashedPassword = bcrypt.hashSync(value, saltRounds);
                this.setDataValue('password', hashedPassword);
            }
        },
        inviteToken: {
            allowNull: true,
            type: DataTypes.STRING,
            unique: true
        },
        inviteExpiresAt: {
            allowNull: true,
            type: DataTypes.DATE
        }
    }, {
        indexes: [
            {
                unique: true,
                fields: ['business_id', 'user_name'],
                name: 'business_name_idx'
            },
            {
                unique: true,
                fields: ['business_id', 'phone_number'],
                name: 'business_phone_idx'
            }
        ],
        defaultScope: {
            attributes: { exclude: ['password'] }
        },
        scopes: {
            withPassword: { attributes: {} }
        },
        underscored: true,
        tableName: 'users',
        validate: {
            requireCredentialsUnlessPending() {
                if (this.status !== 'pending') {
                    if (!this.username || !this.password) {
                        throw new Error('שם משתמש וסיסמה הם שדות חובה למשתמש פעיל');
                    }
                }
            }
        }

    })

    User.associate = (models) => {
        User.belongsTo(models.BusinessShop, { as: 'businessShop', foreignKey: 'business_id' });
        User.hasMany(models.Appointment, { as: 'appointment', foreignKey: 'user_id', targetKey: 'id' });
        User.hasMany(models.EmployeeBlockage, { as: 'employeeBlockage', foreignKey: 'user_id', targetKey: 'id' });
        User.hasOne(models.Permissions, { as: 'permissions', foreignKey: 'user_id', targetKey: 'id' });
        User.hasOne(models.Employee, { as: 'employee', foreignKey: 'id', targetKey: 'id' });
    }

    return User
}