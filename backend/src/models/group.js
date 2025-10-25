module.exports = (sequelize, DataTypes) => {
    const Group = sequelize.define('Group', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        name: { type: DataTypes.STRING, allowNull: false },
        description: { type: DataTypes.TEXT }
    }, { timestamps: true });
    return Group;
};
