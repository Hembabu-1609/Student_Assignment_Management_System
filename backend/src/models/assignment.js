module.exports = (sequelize, DataTypes) => {
    const Assignment = sequelize.define('Assignment', {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        title: { type: DataTypes.STRING, allowNull: false },
        description: { type: DataTypes.TEXT },
        dueDate: { type: DataTypes.DATE },
        onedriveLink: { type: DataTypes.STRING },
        target: { type: DataTypes.ENUM('all', 'groups'), defaultValue: 'all' }
    }, { timestamps: true });
    return Assignment;
};
