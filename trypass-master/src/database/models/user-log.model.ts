import type { Models } from '@interfaces/db'
import type {
    UserLogInstance,
    UserLogModel,
} from '@interfaces/models/user-log.interface'
import type Sequelize from 'sequelize'

export const UserLog = (
    sequelize: Sequelize.Sequelize,
    DataTypes: typeof Sequelize.DataTypes
): UserLogModel => {
    const model: Sequelize.ModelStatic<UserLogInstance> =
        sequelize.define<UserLogInstance>(
            'user_logs',
            {
                id: {
                    primaryKey: true,
                    autoIncrement: true,
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                user_id: {
                    type: DataTypes.INTEGER,
                    allowNull: false,
                },
                log_message: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
                wallet: {
                    type: DataTypes.STRING,
                    allowNull: false,
                },
            },
            {
                createdAt: 'created_at',
                updatedAt: 'updated_at',
            }
        )

    // model.associate = (models: Models) => {
    //   model.belongsTo(models.User, {
    //     foreignKey: "user_id",
    //     as: "user"
    //   })
    // }

    return model
}
